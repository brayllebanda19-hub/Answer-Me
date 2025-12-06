import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import api from "../../../services/axiosService";
import { toast } from "sonner";
import Pagination from "../../ui/Pagination";

const CreateQuestions = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [questionsList, setQuestionsList] = useState([]);
  const [loading, setLoading] = useState(false);

  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
  });

  // ✅ ONE QUIZ → MANY QUESTIONS
  const [quizId, setQuizId] = useState("");

  const [questions, setQuestions] = useState([
    {
      question_type: "multiple_choice",
      question: "",
      options: ["", ""],
      correct_answer: "",
      points: "",
    },
  ]);

  // ============================
  // ✅ LOAD QUESTIONS TABLE
  // ============================
  const loadQuestions = async (page = 1) => {
    try {
      const res = await api.get(`/api/questions?page=${page}`);
      setQuestionsList(res.data.data);

      setPagination({
        current_page: res.data.current_page,
        last_page: res.data.last_page,
      });
    } catch (error) {
      console.error("Failed to fetch questions:", error);
    }
  };

  // ============================
  // ✅ LOAD QUIZZES
  // ============================
  const loadQuizzes = async () => {
    try {
      const res = await api.get("/api/get-quizzes");
      setQuizzes(res.data);
    } catch (error) {
      console.error("Failed to fetch quizzes:", error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      await loadQuizzes();
      await loadQuestions();
    };

    fetchData();
  }, []);

  // ============================
  // ✅ QUESTION HANDLERS
  // ============================
  const addQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      {
        question_type: "multiple_choice",
        question: "",
        options: ["", ""],
        correct_answer: "",
        points: "",
      },
    ]);
  };

  const removeQuestion = (qIndex) => {
    setQuestions((prev) => prev.filter((_, i) => i !== qIndex));
  };

  const updateQuestionField = (qIndex, field, value) => {
    const updated = [...questions];
    updated[qIndex][field] = value;
    setQuestions(updated);
  };

  const addOption = (qIndex) => {
    const updated = [...questions];
    updated[qIndex].options.push("");
    setQuestions(updated);
  };

  const removeOption = (qIndex, optIndex) => {
    const updated = [...questions];
    const removed = updated[qIndex].options[optIndex];

    updated[qIndex].options = updated[qIndex].options.filter(
      (_, i) => i !== optIndex
    );

    if (updated[qIndex].correct_answer === removed) {
      updated[qIndex].correct_answer = "";
    }

    setQuestions(updated);
  };

  const updateOption = (qIndex, optIndex, value) => {
    const updated = [...questions];
    updated[qIndex].options[optIndex] = value;
    setQuestions(updated);
  };

  // ============================
  // ✅ SUBMIT ALL QUESTIONS
  // ============================
  const handleSubmit = async () => {
    setLoading(true);
    try {
      await api.post("/api/questions", {
        quiz_id: quizId,
        questions: questions,
      });

      toast.success("All questions saved successfully!");

      setQuizId("");
      setQuestions([
        {
          question_type: "multiple_choice",
          question: "",
          options: ["", ""],
          correct_answer: "",
          points: "",
        },
      ]);

      loadQuestions(pagination.current_page);
    } catch (error) {
      console.error("Failed to save questions:", error);
      toast.error("Failed to save questions.");
    }finally{
      setLoading(false);
    }
  };

  // ============================
  // ✅ DELETE QUESTION
  // ============================
  const deleteQuestion = async (id) => {
    if (!confirm("Delete this question?")) return;

    try {
      await api.delete(`/api/questions/${id}`);
      toast.success("Question deleted");
      loadQuestions(pagination.current_page);
    } catch (error) {
      console.error("Delete failed:", error);
      toast.error("Failed to delete question");
    }
  };

  return (
    <div>
      {/* ================= HEADER ================= */}
      <div className="mb-6">
        <h2 className="text-white text-2xl font-serif mb-2">
          Create New Questions
        </h2>
        <p className="text-white">Add multiple questions to one quiz</p>
      </div>

      {/* ================= FORM ================= */}
      <div className="bg-gray-300 rounded-lg p-8 mb-10">
        {/* QUIZ SELECT */}
        <div className="mb-6">
          <label className="block text-xl font-serif mb-2">Select Quiz</label>
          <select
            className="w-full px-4 py-3 rounded-lg bg-gray-400 text-white"
            value={quizId}
            onChange={(e) => setQuizId(e.target.value)}
          >
            <option value="">Select Quiz</option>
            {quizzes.map((quiz) => (
              <option key={quiz.id} value={quiz.id}>
                {quiz.title}
              </option>
            ))}
          </select>
        </div>

        {/* ================= QUESTIONS LOOP ================= */}
        {questions.map((q, qIndex) => (
          <div
            key={qIndex}
            className="border border-gray-500 rounded-lg p-6 mb-6"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-serif">Question {qIndex + 1}</h3>

              {questions.length > 1 && (
                <button
                  onClick={() => removeQuestion(qIndex)}
                  className="text-red-500"
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>

            {/* TYPE */}
            <select
              className="w-full px-4 py-3 rounded-lg bg-gray-400 text-white mb-4"
              value={q.question_type}
              onChange={(e) => {
                const type = e.target.value;

                if (type === "true_false") {
                  updateQuestionField(qIndex, "question_type", "true_false");
                  updateQuestionField(qIndex, "options", ["True", "False"]);
                  updateQuestionField(qIndex, "correct_answer", "");
                } else {
                  updateQuestionField(
                    qIndex,
                    "question_type",
                    "multiple_choice"
                  );
                  updateQuestionField(qIndex, "options", ["", ""]);
                  updateQuestionField(qIndex, "correct_answer", "");
                }
              }}
            >
              <option value="multiple_choice">Multiple Choice</option>
              <option value="true_false">True or False</option>
            </select>

            {/* QUESTION */}
            <textarea
              className="w-full px-4 py-3 rounded-lg bg-gray-400 text-white mb-4"
              placeholder="Enter question"
              value={q.question}
              onChange={(e) =>
                updateQuestionField(qIndex, "question", e.target.value)
              }
            />

            {/* OPTIONS */}
            {q.options.map((option, optIndex) => (
              <div key={optIndex} className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={option}
                  disabled={q.question_type === "true_false"}
                  onChange={(e) =>
                    updateOption(qIndex, optIndex, e.target.value)
                  }
                  className="flex-1 px-4 py-3 rounded-lg bg-gray-400 text-white"
                />

                {q.question_type !== "true_false" && optIndex > 1 && (
                  <button
                    onClick={() => removeOption(qIndex, optIndex)}
                    className="text-red-500"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            ))}

            {q.question_type !== "true_false" && (
              <button
                onClick={() => addOption(qIndex)}
                className="w-full mt-2 py-2 bg-gray-400 hover:bg-gray-500 text-white rounded"
              >
                + Add Option
              </button>
            )}

            {/* CORRECT ANSWER */}
            <select
              className="w-full px-4 py-3 rounded-lg bg-gray-400 text-white mt-4"
              value={q.correct_answer}
              onChange={(e) =>
                updateQuestionField(qIndex, "correct_answer", e.target.value)
              }
            >
              <option value="">Select Correct Answer</option>
              {q.options.map((opt, index) => (
                <option key={index} value={opt} disabled={!opt}>
                  {opt || `Option ${index + 1}`}
                </option>
              ))}
            </select>

            {/* POINTS */}
            <input
              type="text"
              className="w-full mt-4 px-4 py-3 rounded-lg bg-gray-400 text-white"
              placeholder="Points"
              value={q.points}
              onChange={(e) =>
                updateQuestionField(qIndex, "points", e.target.value)
              }
            />
          </div>
        ))}

        {/* ADD QUESTION BUTTON */}
        <button
          onClick={addQuestion}
          className="w-full mb-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
        >
          + Add Another Question
        </button>

        {/* SUBMIT */}
        <div className="text-center">
          <button
            disabled={loading}
            onClick={handleSubmit}
            className="px-8 py-3 bg-white rounded-full text-xl font-serif hover:bg-gray-200 transition border-2 border-gray-800"
          >
            {loading ? "Saving..." : "Save All Questions"}
          </button>
        </div>
      </div>

      {/* ================= QUESTIONS TABLE ================= */}
      <div className="bg-gray-300 rounded-lg p-8">
        <h3 className="text-xl font-serif mb-4">Created Questions</h3>

        <div className="overflow-x-auto">
          <table className="w-full border border-gray-500 text-sm">
            <thead className="bg-gray-400 text-white">
              <tr>
                <th className="p-2 border">#</th>
                <th className="p-2 border">Quiz</th>
                <th className="p-2 border">Question</th>
                <th className="p-2 border">Type</th>
                <th className="p-2 border">Correct Answer</th>
                <th className="p-2 border">Points</th>
                <th className="p-2 border">Actions</th>
              </tr>
            </thead>
            <tbody>
              {questionsList.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center p-4">
                    No questions found.
                  </td>
                </tr>
              ) : (
                questionsList.map((q, index) => (
                  <tr key={q.id} className="bg-gray-200">
                    <td className="p-2 border">{index + 1}</td>
                    <td className="p-2 border">{q.quiz.title}</td>
                    <td className="p-2 border">{q.question}</td>
                    <td className="p-2 border">
                      {q.type === "multiple_choice"
                        ? "Multiple Choice"
                        : "True / False"}
                    </td>
                    <td className="p-2 border">{q.correct_answer}</td>
                    <td className="p-2 border">{q.points}</td>
                    <td className="p-2 border text-center">
                      <button
                        onClick={() => deleteQuestion(q.id)}
                        className="p-2 hover:bg-gray-400 rounded"
                      >
                        <Trash2 size={18} className="text-red-500" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <Pagination
          currentPage={pagination.current_page}
          lastPage={pagination.last_page}
          onPageChange={(page) => loadQuestions(page)}
        />
      </div>
    </div>
  );
};

export default CreateQuestions;
