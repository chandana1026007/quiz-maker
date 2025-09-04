export default function Results({ quiz, score, onBack }) {
  return (
    <div>
      <h2>Results</h2>
      <p>
        Your score: {score} / {quiz.questions.length}
      </p>
      <h3>Correct Answers:</h3>
      <ul>
        {quiz.questions.map((q, i) => (
          <li key={i}>
            {q.text} - <b>{q.correct}</b>
          </li>
        ))}
      </ul>
      <button onClick={onBack}>Back to Home</button>
    </div>
  );
}
