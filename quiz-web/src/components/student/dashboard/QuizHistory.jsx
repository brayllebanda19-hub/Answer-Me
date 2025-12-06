import { useEffect, useState } from "react";
import { Eye, Search, X, CheckCircle, XCircle } from "lucide-react";
import api from "../../../services/axiosService";

const QuizHistoryModal = ({ quiz, onClose }) => {
  if (!quiz) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-3xl w-full max-w-4xl p-6 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full"
        >
          <X className="w-6 h-6 text-white" />
        </button>

        <h2 className="text-3xl font-serif mb-4 text-white">{quiz.name}</h2>
        <p className="text-gray-300 mb-6">Subject: {quiz.subject || "N/A"}</p>

        <div className="space-y-4">
          {quiz.answers?.map((answer, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-lg ${
                answer.is_correct
                  ? "bg-green-500/20 border border-green-400"
                  : "bg-red-500/20 border border-red-400"
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                {answer.is_correct ? (
                  <CheckCircle className="w-5 h-5 text-green-400" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-400" />
                )}
                <span className="font-medium text-white">
                  Q{idx + 1}: {answer.question}
                </span>
              </div>
              <div className="text-sm text-gray-300">
                <p>
                  Your answer:{" "}
                  <span
                    className={
                      answer.is_correct ? "text-green-300" : "text-red-300"
                    }
                  >
                    {answer.submitted_answer || "No answer"}
                  </span>
                </p>
                {!answer.is_correct && (
                  <p>
                    Correct answer:{" "}
                    <span className="text-green-300">
                      {answer.correct_answer}
                    </span>
                  </p>
                )}
                <p className="text-gray-400">
                  Points earned: {answer.points_earned} / {answer.total_points}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const QuizHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedQuiz, setSelectedQuiz] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get("/api/quiz-history");
        if (response.data.success) {
          const mapped = response.data.data.map((item) => ({
            id: item.id,
            name: item.name,
            subject: item.subject || "N/A",
            attempt: item.attempt || 1,
            score: `${item.earned_points}/${item.total_points}`,
            percentage: `${item.percentage}%`,
            status: "completed",
            submitted: new Date(item.submitted_at).toLocaleDateString(),
            answers: item.answers || [], // make sure backend sends detailed answers
          }));
          setHistory(mapped);
        }
      } catch (error) {
        console.error("Failed to fetch quiz history:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const filteredHistory = history.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8">
      <h2 className="text-3xl font-serif mb-2">Quiz History</h2>
      <p className="text-gray-300 mb-6">
        View all your quiz attempts and detailed results
      </p>

      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search quiz history..."
            className="w-full bg-gray-400/40 rounded-full py-3 pl-12 pr-4 text-white placeholder-gray-300"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-gray-400/40 rounded-2xl overflow-hidden">
        {loading ? (
          <p className="p-8 text-white text-center">Loading quiz history...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-600">
                  <th className="text-left p-4 font-serif text-xl">Quiz</th>
                  <th className="text-left p-4 font-serif text-xl">Attempt</th>
                  <th className="text-left p-4 font-serif text-xl">Score</th>
                  <th className="text-left p-4 font-serif text-xl">
                    Percentage
                  </th>
                  <th className="text-left p-4 font-serif text-xl">Status</th>
                  <th className="text-left p-4 font-serif text-xl">
                    Submitted
                  </th>
                  <th className="text-left p-4 font-serif text-xl">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.length > 0 ? (
                  filteredHistory.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-gray-600 last:border-0"
                    >
                      <td className="p-4">
                        <div className="font-medium">{item.name}</div>
                        <div className="text-sm text-gray-300">
                          {item.subject}
                        </div>
                      </td>
                      <td className="p-4 text-2xl">{item.attempt}</td>
                      <td className="p-4 text-xl">{item.score}</td>
                      <td className="p-4 text-xl">{item.percentage}</td>
                      <td className="p-4">
                        <span className="bg-white/20 px-4 py-2 rounded-full text-sm">
                          {item.status}
                        </span>
                      </td>
                      <td className="p-4">{item.submitted}</td>
                      <td className="p-4">
                        <button
                          onClick={() => setSelectedQuiz(item)}
                          className="bg-white/20 px-4 py-2 rounded-full flex items-center gap-2 hover:bg-white/30"
                        >
                          <Eye size={20} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="text-center p-4 text-gray-300">
                      No quizzes found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedQuiz && (
        <QuizHistoryModal
          quiz={selectedQuiz}
          onClose={() => setSelectedQuiz(null)}
        />
      )}
    </div>
  );
};

export default QuizHistory;
