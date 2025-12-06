import { useEffect, useState } from "react";
import { Download, Eye, X } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import api from "../../../services/axiosService";

const Submissions = () => {
  const [submissions, setSubmissions] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
  });
  const [debounceTimeout, setDebounceTimeout] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [answersLoading, setAnswersLoading] = useState(false);

  // Fetch submissions
  const fetchSubmissions = async (page = 1, query = "") => {
    try {
      setLoading(true);
      const res = await api.get(
        `/api/submissions?page=${page}&search=${query}`
      );
      const data = res.data;
      setSubmissions(data.data || []);
      setPagination({
        current_page: data.current_page,
        last_page: data.last_page,
      });
    } catch (error) {
      console.error("Failed to fetch submissions:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearch(value);
    if (debounceTimeout) clearTimeout(debounceTimeout);

    const timeout = setTimeout(() => {
      fetchSubmissions(1, value);
    }, 500);

    setDebounceTimeout(timeout);
  };

  const handleViewDetails = async (submissionId) => {
    setModalOpen(true);
    setAnswers([]);
    setAnswersLoading(true);
    try {
      const res = await api.get(`/api/submissions/${submissionId}/answers`);
      setAnswers(res.data.data || []);
    } catch (error) {
      console.error("Failed to fetch answers:", error);
    } finally {
      setAnswersLoading(false);
    }
  };

  // Export PDF
  const exportPDF = () => {
    const doc = new jsPDF("p", "pt"); // Portrait, points unit

    // Title
    doc.setFontSize(18);
    doc.text("Quiz Submissions Report", 40, 40);

    // Generated date
    doc.setFontSize(12);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 40, 60);

    // Table headers
    const headers = [
      ["Student", "Email", "Quiz", "Score", "Percentage", "Submitted"],
    ];

    // Table rows
    const rows = submissions.map((sub) => [
      sub.user_name,
      sub.user_email,
      sub.quiz_title,
      `${sub.earned_points}/${sub.total_points}`,
      `${sub.percentage}%`,
      new Date(sub.submitted_at).toLocaleDateString(),
    ]);

    // Add autoTable
    autoTable(doc, {
      head: headers,
      body: rows,
      startY: 80, // start below title
      theme: "striped", // striped rows
      headStyles: {
        fillColor: [40, 40, 40], // dark gray
        textColor: 255,
        fontStyle: "bold",
      },
      alternateRowStyles: {
        fillColor: [240, 240, 240], // light gray
      },
      margin: { left: 40, right: 40 },
    });

    // Save PDF
    doc.save("submissions.pdf");
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-white text-2xl font-serif mb-2">
          Quiz Submissions
        </h2>
        <p className="text-white">
          View detailed student submission and answers
        </p>
      </div>

      <div className="bg-gray-300 rounded-lg p-6">
        <div className="flex gap-4 mb-4">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search Submissions....."
              className="w-full pl-12 pr-4 py-3 rounded-lg bg-gray-400 text-white placeholder-gray-200"
              value={search}
              onChange={handleSearchChange}
            />
          </div>
          <button
            onClick={exportPDF}
            className="px-6 py-3 bg-gray-400 rounded-lg flex items-center gap-2 text-white hover:bg-gray-500 transition"
          >
            <Download size={20} />
            Export PDF
          </button>
        </div>

        <div className="bg-gray-400 rounded-lg overflow-hidden">
          <div className="grid grid-cols-6 p-4 font-serif">
            <div>Student</div>
            <div>Quiz</div>
            <div>Score</div>
            <div>Percentage</div>
            <div>Submitted</div>
            <div>Action</div>
          </div>

          {loading ? (
            <div className="p-4 text-white text-center">
              Loading submissions...
            </div>
          ) : submissions.length === 0 ? (
            <div className="p-4 text-white text-center">
              No submissions found.
            </div>
          ) : (
            submissions.map((item) => (
              <div
                key={item.id}
                className="bg-gray-500 p-4 grid grid-cols-6 items-center border-b border-gray-600 text-gray-100"
              >
                <div>
                  <div>{item.user_name}</div>
                  <div className="text-sm text-gray-300">{item.user_email}</div>
                </div>
                <div>{item.quiz_title}</div>
                <div>
                  {item.earned_points}/{item.total_points}
                </div>
                <div>{item.percentage}%</div>
                <div>{new Date(item.submitted_at).toLocaleDateString()}</div>
                <div>
                  <button
                    className="px-6 py-2 bg-white text-gray-900 rounded-full text-sm border-2 border-gray-800 flex items-center gap-2 hover:bg-gray-200 transition"
                    onClick={() => handleViewDetails(item.id)}
                  >
                    <Eye size={16} />
                    View Details
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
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
                onClick={() => fetchSubmissions(i + 1, search)}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
          <div className="bg-gray-800 rounded-lg w-3/4 max-w-3xl p-6 relative">
            <button
              className="absolute top-4 right-4 text-white"
              onClick={() => setModalOpen(false)}
            >
              <X size={24} />
            </button>
            <h3 className="text-xl text-white font-serif mb-4">
              Submission Details
            </h3>
            {answersLoading ? (
              <p className="text-white">Loading answers...</p>
            ) : answers.length === 0 ? (
              <p className="text-white">No answers found.</p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {answers.map((ans, idx) => (
                  <div
                    key={idx}
                    className="bg-gray-700 p-3 rounded-lg flex justify-between"
                  >
                    <div>
                      <p className="text-white">{ans.question}</p>
                      <p className="text-sm text-gray-300">
                        Your Answer: {ans.answer}
                      </p>
                    </div>
                    <div className="text-white font-semibold">
                      {ans.points} pts
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Submissions;
