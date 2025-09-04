import { useState } from "react";

export default function CreateQuiz({ onSave }) {
  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correct, setCorrect] = useState("");

  const addQuestion = () => {
    if (!currentQ || !correct) return alert("Fill all fields!");
    setQuestions([...questions, { text: currentQ, options, correct }]);
    setCurrentQ("");
    setOptions(["", "", "", ""]);
    setCorrect("");
  };

  const saveQuiz = () => {
    if (!title || questions.length === 0)
      return alert("Enter title & at least one question!");
    onSave({ title, questions });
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

      <h3>Add Question</h3>
      <input
        type="text"
        placeholder="Question"
        value={currentQ}
        onChange={(e) => setCurrentQ(e.target.value)}
      />

      {options.map((opt, i) => (
        <input
          key={i}
          type="text"
          placeholder={`Option ${i + 1}`}
          value={opt}
          onChange={(e) => {
            const newOpts = [...options];
            newOpts[i] = e.target.value;
            setOptions(newOpts);
          }}
        />
      ))}

      <input
        type="text"
        placeholder="Correct Answer"
        value={correct}
        onChange={(e) => setCorrect(e.target.value)}
      />
      <button onClick={addQuestion}>Add Question</button>

      <h4>Questions Added: {questions.length}</h4>
      <button onClick={saveQuiz}>Save Quiz</button>
    </div>
  );
}
