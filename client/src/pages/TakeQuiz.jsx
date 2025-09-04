export default function TakeQuiz({ quiz, userAnswers, setUserAnswers, onSubmit }) {
  return (
    <div>
      <h2>{quiz.title}</h2>
      {quiz.questions.map((q, i) => (
        <div key={i} className="question-card">
          <p>
            {i + 1}. {q.text}
          </p>
          {q.options.map((opt, j) => (
            <label key={j} className="option-label">
              <input
                type="radio"
                name={`q${i}`}
                value={opt}
                checked={userAnswers[i] === opt}
                onChange={() => {
                  const newAnswers = [...userAnswers];
                  newAnswers[i] = opt;
                  setUserAnswers(newAnswers);
                }}
              />
              {opt}
            </label>
          ))}
        </div>
      ))}
      <button onClick={onSubmit}>Submit Quiz</button>
    </div>
  );
}
