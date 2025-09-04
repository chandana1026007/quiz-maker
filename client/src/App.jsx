import React, { useState } from "react";
import "./styles.css";

export default function App() {
  const [users, setUsers] = useState([]); // { username, password }
  const [currentUser, setCurrentUser] = useState(null);
  const [mode, setMode] = useState("home"); // home | register | login | create | take | results
  const [quizzes, setQuizzes] = useState([]);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [userAnswers, setUserAnswers] = useState([]);
  const [score, setScore] = useState(0);

  // Handle Register
  const handleRegister = (username, password) => {
    if (users.find((u) => u.username === username)) {
      alert("Username already exists!");
      return;
    }
    setUsers([...users, { username, password }]);
    alert("Registration successful! Please login.");
    setMode("login");
  };

  // Handle Login
  const handleLogin = (username, password) => {
    const found = users.find(
      (u) => u.username === username && u.password === password
    );
    if (found) {
      setCurrentUser(found.username);
      setMode("home");
    } else {
      alert("Invalid credentials!");
    }
  };

  // Handle Logout
  const handleLogout = () => {
    setCurrentUser(null);
    setMode("home");
  };

  // Create Quiz
  const handleCreateQuiz = (title, questions) => {
    setQuizzes([...quizzes, { title, questions }]);
    setMode("home");
  };

  // Take Quiz
  const handleTakeQuiz = (quiz) => {
    setActiveQuiz(quiz);
    setUserAnswers([]);
    setScore(0);
    setMode("take");
  };

  const handleSubmitQuiz = () => {
    let newScore = 0;
    activeQuiz.questions.forEach((q, i) => {
      if (userAnswers[i] === q.correct) newScore++;
    });
    setScore(newScore);
    setMode("results");
  };

  return (
    <div className="app-container">
      <h1>Quiz Maker 🎯</h1>

      {/* Auth Display */}
      {currentUser ? (
        <div style={{ marginBottom: "20px" }}>
          <p>
            Logged in as <b>{currentUser}</b>{" "}
            <button onClick={handleLogout}>Logout</button>
          </p>
        </div>
      ) : (
        <div style={{ marginBottom: "20px" }}>
          <button onClick={() => setMode("login")}>Login</button>
          <button onClick={() => setMode("register")}>Register</button>
        </div>
      )}

      {/* Navigation */}
      <div style={{ marginBottom: "20px" }}>
        <button onClick={() => setMode("home")}>Home</button>
        {currentUser && <button onClick={() => setMode("create")}>Create Quiz</button>}
        <button onClick={() => setMode("list")}>Browse Quizzes</button>
      </div>

      {/* Screens */}
      {mode === "home" && (
        <div>
          <h2>Welcome to QuizMaker</h2>
          <p>Create quizzes or test your knowledge instantly.</p>
        </div>
      )}

      {mode === "register" && (
        <AuthForm title="Register" onSubmit={handleRegister} />
      )}

      {mode === "login" && (
        <AuthForm title="Login" onSubmit={handleLogin} />
      )}

      {mode === "create" && currentUser && (
        <CreateQuiz onSubmit={handleCreateQuiz} />
      )}

      {mode === "list" && (
        <div>
          <h2>Available Quizzes</h2>
          <ul className="quiz-list">
            {quizzes.length === 0 && <p>No quizzes yet.</p>}
            {quizzes.map((q, i) => (
              <li key={i} className="quiz-item">
                <h3>{q.title}</h3>
                <button onClick={() => handleTakeQuiz(q)}>Take Quiz</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {mode === "take" && activeQuiz && (
        <div>
          <h2>{activeQuiz.title}</h2>
          {activeQuiz.questions.map((q, i) => (
            <div key={i} className="question-card">
              <p>{q.text}</p>
              {q.options.map((opt, idx) => (
                <label key={idx} style={{ display: "block" }}>
                  <input
                    type="radio"
                    name={`q${i}`}
                    value={opt}
                    checked={userAnswers[i] === opt}
                    onChange={() => {
                      const updated = [...userAnswers];
                      updated[i] = opt;
                      setUserAnswers(updated);
                    }}
                  />
                  {opt}
                </label>
              ))}
            </div>
          ))}
          <button onClick={handleSubmitQuiz}>Submit Quiz</button>
        </div>
      )}

      {mode === "results" && (
        <div className="result-box">
          <h2>Results</h2>
          <p>
            You scored {score} / {activeQuiz.questions.length}
          </p>
          <button onClick={() => setMode("home")}>Go Home</button>
        </div>
      )}
    </div>
  );
}

/* ---------------- AUTH FORM ---------------- */
function AuthForm({ title, onSubmit }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  return (
    <div className="question-card">
      <h2>{title}</h2>
      <input
        type="text"
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button onClick={() => onSubmit(username, password)}>{title}</button>
    </div>
  );
}

/* ---------------- CREATE QUIZ FORM ---------------- */
function CreateQuiz({ onSubmit }) {
  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState([]);

  const addQuestion = () => {
    setQuestions([
      ...questions,
      { text: "", options: ["", "", "", ""], correct: "" },
    ]);
  };

  const updateQuestion = (index, key, value) => {
    const updated = [...questions];
    updated[index][key] = value;
    setQuestions(updated);
  };

  return (
    <div>
      <h2>Create a Quiz</h2>
      <input
        type="text"
        placeholder="Quiz Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <button onClick={addQuestion}>Add Question</button>

      {questions.map((q, i) => (
        <div key={i} className="question-card">
          <input
            type="text"
            placeholder="Question text"
            value={q.text}
            onChange={(e) => updateQuestion(i, "text", e.target.value)}
          />
          {q.options.map((opt, idx) => (
            <input
              key={idx}
              type="text"
              placeholder={`Option ${idx + 1}`}
              value={opt}
              onChange={(e) => {
                const updated = [...questions];
                updated[i].options[idx] = e.target.value;
                setQuestions(updated);
              }}
            />
          ))}
          <input
            type="text"
            placeholder="Correct Answer"
            value={q.correct}
            onChange={(e) => updateQuestion(i, "correct", e.target.value)}
          />
        </div>
      ))}

      <button onClick={() => onSubmit(title, questions)}>Save Quiz</button>
    </div>
  );
}
