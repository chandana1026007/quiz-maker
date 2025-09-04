import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.js";
import quizRoutes from "./routes/quizzes.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (_, res)=> res.send("Quiz API running ✅"));

app.use("/api/auth", authRoutes);
app.use("/api/quizzes", quizRoutes);

const PORT = process.env.PORT || 5001;
app.listen(PORT, ()=> console.log(`✅ Server on http://localhost:${PORT}`));
