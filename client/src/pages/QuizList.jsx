export default function QuizList({ quizzes, onTakeQuiz }) {
  return (
    <div>
      <h2>Available Quizzes</h2>
      {quizzes.length === 0 && <p>No quizzes yet. Create one!</p>}
      <ul>
        {quizzes.map((quiz, i) => (
          <li key={i}>
            {quiz.title}{" "}
            <button onClick={() => onTakeQuiz(i)}>Take Quiz</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
