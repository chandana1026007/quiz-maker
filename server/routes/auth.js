import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET;

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if(!name || !email || !password) return res.status(400).json({message: "All fields required"});

  try {
    const exists = await pool.query("SELECT id FROM users WHERE email=$1", [email]);
    if(exists.rows.length) return res.status(400).json({message: "Email already registered"});

    const hashed = await bcrypt.hash(password, 10);
    const q = await pool.query(
      "INSERT INTO users(name,email,password) VALUES($1,$2,$3) RETURNING id,name,email,role",
      [name, email, hashed]
    );
    const user = q.rows[0];
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: "2h" });
    res.json({ token, user });
  } catch (e) {
    console.error("register:", e);
    res.status(500).json({message:"Server error"});
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if(!email || !password) return res.status(400).json({message:"Email & password required"});
  try {
    const q = await pool.query("SELECT * FROM users WHERE email=$1", [email]);
    if(!q.rows.length) return res.status(401).json({message:"Invalid credentials"});
    const user = q.rows[0];
    const ok = await bcrypt.compare(password, user.password);
    if(!ok) return res.status(401).json({message:"Invalid credentials"});

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: "2h" });
    res.json({ token, user: { id:user.id, name:user.name, email:user.email, role:user.role }});
  } catch (e) {
    console.error("login:", e);
    res.status(500).json({message:"Server error"});
  }
});

export default router;
