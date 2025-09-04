const API = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

export function authHeader() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const api = {
  async login(email, password) {
    const r = await fetch(`${API}/auth/login`, {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({email, password})
    });
    if(!r.ok) throw new Error((await r.json()).message || "Login failed");
    return r.json();
  },
  async register(name, email, password) {
    const r = await fetch(`${API}/auth/register`, {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({name, email, password})
    });
    if(!r.ok) throw new Error((await r.json()).message || "Register failed");
    return r.json();
  },
  async listQuizzes(){
    const r = await fetch(`${API}/quizzes`);
    return r.json();
  },
  async getQuiz(id){
    const r = await fetch(`${API}/quizzes/${id}`);
    return r.json();
  },
  async createQuiz(payload){
    const r = await fetch(`${API}/quizzes`, {
      method: "POST",
      headers: { "Content-Type":"application/json", ...authHeader() },
      body: JSON.stringify(payload)
    });
    if(!r.ok) throw new Error((await r.json()).message || "Create failed");
    return r.json();
  },
  async submitQuiz(id, answers){
    const r = await fetch(`${API}/quizzes/${id}/submit`, {
      method: "POST",
      headers: {"Content-Type":"application/json", ...authHeader()},
      body: JSON.stringify({answers})
    });
    if(!r.ok) throw new Error((await r.json()).message || "Submit failed");
    return r.json();
  }
};
