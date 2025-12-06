import { useEffect, useState, useRef } from "react";
import { Search } from "lucide-react";
import api from "../../../services/axiosService";

const Score = () => {
  const [scores, setScores] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
  });
  const searchRef = useRef(null);

  // Fetch scores from backend
  const fetchScores = async (page = 1, query = "") => {
    try {
      setLoading(true);
      const response = await api.get("/api/student-scores", {
        params: { page, search: query },
      });

      if (response.data.success) {
        setScores(response.data.data);
        setPagination({
          current_page: response.data.current_page,
          last_page: response.data.last_page,
        });
      } else {
        setScores([]);
      }
    } catch (error) {
      console.error("Error fetching scores:", error);
    } finally {
      setLoading(false);
    }
  };

  // Load initial data
  useEffect(() => {
    fetchScores();
  }, []);

  // Debounce search
  useEffect(() => {
    if (searchRef.current) clearTimeout(searchRef.current);
    searchRef.current = setTimeout(() => {
      fetchScores(1, search);
    }, 500); // 500ms debounce
    return () => clearTimeout(searchRef.current);
  }, [search]);

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-white text-2xl font-serif mb-2">Students Scores</h2>
        <p className="text-white">View and analyze student quiz performance</p>
      </div>

      <div className="bg-gray-300 rounded-lg p-6">
        <div className="flex gap-4 mb-4">
          <div className="relative flex-1">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              size={20}
            />
            <input
              type="text"
              placeholder="Search Students or Quizzes..."
              className="w-full pl-12 pr-4 py-3 rounded-lg bg-gray-400 text-white placeholder-gray-200"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* TABLE */}
        <div className="bg-gray-400 rounded-lg overflow-hidden">
          <div className="grid grid-cols-5 p-4 font-serif bg-gray-500">
            <div>Student</div>
            <div>Quiz</div>
            <div>Score</div>
            <div>Percentage</div>
            <div>Submitted</div>
          </div>

          {loading ? (
            <div className="p-4 text-center text-white">Loading...</div>
          ) : scores.length === 0 ? (
            <div className="p-4 text-center text-white">No scores found.</div>
          ) : (
            scores.map((item) => (
              <div
                key={item.id}
                className="bg-gray-500 p-4 grid grid-cols-5 items-center border-b border-gray-600"
              >
                <div>
                  <div>{item.user_name}</div>
                  <div className="text-sm text-gray-300">{item.user_email}</div>
                </div>
                <div>{item.quiz_title}</div>
                <div>
                  {item.earned_points} / {item.total_points}
                </div>
                <div>{item.percentage}%</div>
                <div>{new Date(item.submitted_at).toLocaleDateString()}</div>
              </div>
            ))
          )}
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
                onClick={() => fetchScores(i + 1, search)}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Score;
