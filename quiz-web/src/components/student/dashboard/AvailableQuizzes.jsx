import { useState } from "react";
import api from "../../../services/axiosService";
import QuizModal from "../shared/QuizModal";

// Updated AvailableQuizzes component with modal integration
const AvailableQuizzes = ({
  quizzes,
  pagination,
  loadQuizzes,
  search,
  fetchStats,
}) => {
  const [selectedQuiz, setSelectedQuiz] = useState(null);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-CA", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const [localSearch, setLocalSearch] = useState(search);
  const [debounceTimeout, setDebounceTimeout] = useState(null);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setLocalSearch(value);

    if (debounceTimeout) clearTimeout(debounceTimeout);

    const timeout = setTimeout(() => {
      loadQuizzes(1, value); // call Dashboard's loadQuizzes
    }, 500); // 500ms debounce

    setDebounceTimeout(timeout);
  };

  const totalPoints = (questions) => {
    return questions.reduce((sum, q) => sum + Number(q.points || 0), 0);
  };

  const handleStartQuiz = (quiz) => {
    setSelectedQuiz(quiz);
  };

  const handleCloseModal = () => {
    setSelectedQuiz(null);
  };

  const handleSubmitQuiz = async (payload) => {
    try {
      // Replace with your actual API endpoint
      const response = await api.post("/api/answers", payload);

      const data = response.data;

      console.log("data: ", data);
      fetchStats();
      return data;
    } catch (error) {
      console.error("Error submitting quiz:", error);
      return {
        success: false,
        message: error.message || "An error occurred",
      };
    }
  };

  return (
    <div className="p-8">
      <h2 className="text-3xl font-serif mb-2">Available Quizzes</h2>
      <p className="text-gray-300 mb-6">Browse and take available quizzes</p>

      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Search Quizzes....."
            value={localSearch}
            onChange={handleInputChange}
            className="w-full bg-gray-400/40 rounded-full py-3 pl-12 pr-4 text-white placeholder-gray-300"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {quizzes.map((quiz, index) => (
          <div key={index} className="bg-gray-400/40 rounded-2xl p-6">
            <h3 className="text-2xl font-serif mb-2">
              {quiz.title}{" "}
              {quiz.has_taken && (
                <span className="text-sm">(Already Taken)</span>
              )}
            </h3>
            {quiz.descriptions && (
              <p className="text-sm mb-4">{quiz.descriptions}</p>
            )}
            <ul className="space-y-1 mb-6 text-sm">
              <li>• Teacher: {quiz.user.full_name}</li>
              <li>• Questions: {quiz.questions.length}</li>
              <li>• Total Points: {totalPoints(quiz.questions)}</li>
              <li>• Time Limit: {quiz.questions.length * 2} min</li>
              <li>• {formatDate(quiz.created_at)}</li>
            </ul>
            <button
              onClick={() => handleStartQuiz(quiz)}
              className={`w-full py-3 rounded-full font-medium ${
                quiz.status !== "active" ||
                !quiz.questions.length ||
                quiz.has_taken
                  ? "bg-gray-500/60 cursor-not-allowed"
                  : "bg-gray-200 text-black hover:bg-gray-300"
              }`}
              disabled={
                quiz.status !== "active" ||
                !quiz.questions.length ||
                quiz.has_taken
              }
            >
              {quiz.status !== "active" || quiz.has_taken
                ? "Disabled"
                : "Start Quiz"}
            </button>
          </div>
        ))}
      </div>
      {/* PAGINATION */}
      {pagination.last_page > 1 && (
        <div className="flex justify-center gap-3 mt-4">
          {[...Array(pagination.last_page)].map((_, i) => (
            <button
              key={i}
              className={`px-4 py-2 rounded ${
                pagination.current_page === i + 1
                  ? "bg-gray-700 text-white"
                  : "bg-gray-500 text-white"
              }`}
              onClick={() => loadQuizzes(i + 1, search)}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}

      {selectedQuiz && (
        <QuizModal
          quiz={selectedQuiz}
          onClose={handleCloseModal}
          onSubmit={handleSubmitQuiz}
          loadQuizzes={loadQuizzes}
          
        />
      )}
    </div>
  );
};

export default AvailableQuizzes;
