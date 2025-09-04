import { Router } from "express";
import { pool } from "../db.js";
import jwt from "jsonwebtoken";

const router = Router();

function auth(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if(!token) return res.status(401).json({message:"No token"});
  jwt.verify(token, process.env.JWT_SECRET, (err, user)=>{
    if(err) return res.status(403).json({message:"Invalid token"});
    req.user = user;
    next();
  });
}

/**
 * GET /api/quizzes
 * List quizzes
 */
router.get("/", async (req, res)=>{
  try {
    const q = await pool.query("SELECT q.*, u.name AS author_name FROM quizzes q LEFT JOIN users u ON q.author_id=u.id ORDER BY q.created_at DESC");
    res.json(q.rows);
  } catch(e){
    console.error("list quizzes:", e);
    res.status(500).json({message:"Server error"});
  }
});

/**
 * POST /api/quizzes
 * Create quiz with questions and options
 * Body example:
 * {
 *   title, description,
 *   questions: [
 *     { text, options: [{text,is_correct}, ...] },
 *     ...
 *   ]
 * }
 */
router.post("/", auth, async (req, res)=>{
  const client = await pool.connect();
  try {
    const { title, description, questions } = req.body;
    if(!title || !questions?.length) return res.status(400).json({message:"Title & questions required"});

    await client.query("BEGIN");
    const qQuiz = await client.query(
      "INSERT INTO quizzes(title, description, author_id) VALUES($1,$2,$3) RETURNING *",
      [title, description || null, req.user.id]
    );
    const quiz = qQuiz.rows[0];

    for (let i=0; i<questions.length; i++){
      const q = questions[i];
      const qQuestion = await client.query(
        'INSERT INTO questions(quiz_id, text, "order") VALUES($1,$2,$3) RETURNING id',
        [quiz.id, q.text, i]
      );
      const questionId = qQuestion.rows[0].id;

      for (const opt of q.options){
        await client.query(
          "INSERT INTO options(question_id, text, is_correct) VALUES($1,$2,$3)",
          [questionId, opt.text, !!opt.is_correct]
        );
      }
    }

    await client.query("COMMIT");
    res.json({ message:"Quiz created", quizId: quiz.id });
  } catch(e){
    await client.query("ROLLBACK");
    console.error("create quiz:", e);
    res.status(500).json({message:"Server error creating quiz"});
  } finally {
    client.release();
  }
});

/**
 * GET /api/quizzes/:id
 * Quiz with questions + options (for taking)
 */
router.get("/:id", async (req, res)=>{
  try {
    const { id } = req.params;
    const quizQ = await pool.query("SELECT * FROM quizzes WHERE id=$1", [id]);
    if(!quizQ.rows.length) return res.status(404).json({message:"Quiz not found"});
    const quiz = quizQ.rows[0];

    const questionsQ = await pool.query(
      'SELECT * FROM questions WHERE quiz_id=$1 ORDER BY "order" ASC', [id]
    );
    const questions = questionsQ.rows;

    const ids = questions.map(q=>q.id);
    let optionsByQuestion = {};
    if(ids.length){
      const optsQ = await pool.query(
        `SELECT * FROM options WHERE question_id = ANY($1::int[])`, [ids]
      );
      for(const opt of optsQ.rows){
        optionsByQuestion[opt.question_id] = optionsByQuestion[opt.question_id] || [];
        optionsByQuestion[opt.question_id].push(opt);
      }
    }

    const payload = {
      ...quiz,
      questions: questions.map(q=>({
        id: q.id,
        text: q.text,
        options: (optionsByQuestion[q.id] || []).map(o=>({ id:o.id, text:o.text }))
      }))
    };
    res.json(payload);
  } catch(e){
    console.error("get quiz:", e);
    res.status(500).json({message:"Server error"});
  }
});

/**
 * POST /api/quizzes/:id/submit
 * Submit answers -> returns score and stores attempt
 * Body: { answers: [{question_id, option_id}, ...] }
 */
router.post("/:id/submit", auth, async (req, res)=>{
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const { answers } = req.body;
    if(!Array.isArray(answers) || !answers.length) {
      return res.status(400).json({message:"Answers required"});
    }

    // Load correct options
    const qIds = answers.map(a=>a.question_id);
    const optsQ = await client.query(
      `SELECT o.id, o.question_id, o.is_correct
       FROM options o
       WHERE o.question_id = ANY($1::int[])`,
      [qIds]
    );

    const correctMap = new Map(); // question_id -> correct option_id(s)
    for (const row of optsQ.rows){
      if(row.is_correct){
        const arr = correctMap.get(row.question_id) || [];
        arr.push(row.id);
        correctMap.set(row.question_id, arr);
      }
    }

    let score = 0;
    for (const a of answers){
      const correctIds = correctMap.get(a.question_id) || [];
      if (correctIds.includes(Number(a.option_id))) score++;
    }
    const total = answers.length;

    await client.query("BEGIN");
    const attemptQ = await client.query(
      "INSERT INTO attempts(quiz_id, user_id, score, total) VALUES($1,$2,$3,$4) RETURNING id, score, total",
      [id, req.user.id, score, total]
    );
    const attemptId = attemptQ.rows[0].id;

    for (const a of answers){
      const correctIds = correctMap.get(a.question_id) || [];
      const isCorrect = correctIds.includes(Number(a.option_id));
      await client.query(
        "INSERT INTO attempt_answers(attempt_id, question_id, selected_option_id, is_correct) VALUES($1,$2,$3,$4)",
        [attemptId, a.question_id, a.option_id, isCorrect]
      );
    }

    await client.query("COMMIT");
    res.json({ message: "Submitted", score, total, attemptId });
  } catch(e){
    await client.query("ROLLBACK");
    console.error("submit:", e);
    res.status(500).json({message:"Server error submitting quiz"});
  } finally {
    client.release();
  }
});

export default router;
