import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import api from "../../../services/axiosService";
import Pagination from "../../ui/Pagination";
import { toast } from "sonner";

const QuizRoom = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
  });
  const [error, setError] = useState({});

  const [title, setTitle] = useState("");
  const [descriptions, setDescriptions] = useState("");

  // Fetch quizzes with pagination
  const loadQuizzes = async (page = 1) => {
    const res = await api.get(`/api/quizzes?page=${page}`);

    setQuizzes(res.data.data);
    setPagination({
      current_page: res.data.current_page,
      last_page: res.data.last_page,
    });
  };

  useEffect(() => {
    const fetchData = async () => {
      await loadQuizzes();
    };

    fetchData();
  }, []);

  // Create Quiz
  const createQuiz = async () => {
    try {
      await api.post("/api/quizzes", {
        title,
        descriptions,
      });

      setTitle("");
      setDescriptions("");
      setError({});

      loadQuizzes(1);
      toast.success("Quiz create successfully!");
    } catch (error) {
      if (error.response && error.response.status === 422) {
        const validationErrors = error.response.data.errors;

        console.log("Validation Errors:", validationErrors);

        setError(validationErrors);

        return;
      }
    }
  };

  // Update quiz status
  const updateQuiz = async (id, status) => {
    await api.put(`/api/quizzes/${id}`, { status });
    loadQuizzes(pagination.current_page);
    toast.success("Quiz updated successfully!");
  };

  // Delete quiz
  const deleteQuiz = async (id) => {
    await api.delete(`/api/quizzes/${id}`);
    loadQuizzes(pagination.current_page);
    toast.success("Quiz deleted successfully!");
  };

  return (
    <div>
      {/* Create Quiz Section */}
      <div className="bg-gray-200 rounded-lg p-8 mb-8">
        <div className="grid md:grid-cols-2 gap-8 mb-6">
          <div>
            <label className="block text-xl font-serif mb-2">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              type="text"
              placeholder="Enter Quiz Title"
              className="w-full px-4 py-3 rounded-lg bg-gray-400 text-white"
            />
            {error?.title && (
              <p className="text-red-800">{error?.title?.[0]}</p>
            )}
          </div>
          <div>
            <label className="block text-xl font-serif mb-2">Description</label>
            <input
              value={descriptions}
              onChange={(e) => setDescriptions(e.target.value)}
              type="text"
              placeholder="Enter Quiz Description"
              className="w-full px-4 py-3 rounded-lg bg-gray-400 text-white"
            />
            {error?.descriptions && (
              <p className="text-red-800">{error?.descriptions?.[0]}</p>
            )}
          </div>
        </div>

        <div className="text-center">
          <button
            onClick={createQuiz}
            className="px-8 py-3 bg-gray-300 rounded-full text-xl font-serif hover:bg-gray-400"
          >
            CREATE Quiz
          </button>
        </div>
      </div>

      {/* Quizzes List */}
      <div className="bg-gray-300 rounded-lg overflow-hidden">
        <div className="grid grid-cols-6 bg-gray-400 p-4 font-serif">
          <div>Quiz Details</div>
          <div>Students</div>
          <div>No. of Question</div>
          <div>Status</div>
          <div>Created</div>
          <div>Actions</div>
        </div>

        {quizzes.map((quiz) => (
          <div
            key={quiz.id}
            className="p-4 grid grid-cols-6 items-center border-b border-gray-400"
          >
            <div>{quiz.title}</div>
            <div>{quiz.takers.length}</div>
            <div>{quiz.no_of_question ?? 0}</div>
            <div className="capitalize">{quiz.status}</div>
            <div>{new Date(quiz.created_at).toLocaleDateString()}</div>

            <div className="flex gap-2">
              {quiz.status === "active" ? (
                <button
                  onClick={() => updateQuiz(quiz.id, "completed")}
                  className="px-4 py-1 bg-red-400 rounded text-sm"
                >
                  END
                </button>
              ) : (
                <button
                  onClick={() => updateQuiz(quiz.id, "active")}
                  className={`px-4 py-1 rounded text-sm ${
                    quiz.no_of_question < 1
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-green-400 hover:bg-green-500"
                  }`}
                  disabled={quiz.no_of_question < 1}
                >
                  START
                </button>
              )}

              <button
                onClick={() => deleteQuiz(quiz.id)}
                className="p-1 hover:bg-gray-400 rounded"
              >
                <Trash2 size={20} className="text-red-500" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination Component */}
      <Pagination
        currentPage={pagination.current_page}
        lastPage={pagination.last_page}
        onPageChange={(page) => loadQuizzes(page)}
      />
    </div>
  );
};

export default QuizRoom;
