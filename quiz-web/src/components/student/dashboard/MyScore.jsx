import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Search } from "lucide-react";
import api from "../../../services/axiosService";

const MyScore = () => {
  const [scores, setScores] = useState([]);
  const [filteredScores, setFilteredScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Fetch quiz scores from backend
  const fetchScores = async () => {
    try {
      setLoading(true);
      const response = await api.get("/api/my-scores");
      if (response.data.success) {
        setScores(response.data.data || []);
        setFilteredScores(response.data.data || []);
      } else {
        toast.error(response.data.message || "Failed to load scores");
      }
    } catch (error) {
      console.error("Error fetching scores:", error);
      toast.error("An error occurred while fetching scores");
    } finally {
      setLoading(false);
    }
  };

  // Filter scores on search input
  useEffect(() => {
    const lowerSearch = search.toLowerCase();
    const filtered = scores.filter((item) =>
      item.name.toLowerCase().includes(lowerSearch)
    );
    setFilteredScores(filtered);
  }, [search, scores]);

  useEffect(() => {
    fetchScores();
  }, []);

  return (
    <div className="p-8">
      <h2 className="text-3xl font-serif mb-2">My Quiz Score</h2>
      <p className="text-gray-300 mb-6">Your performance across all quizzes</p>

      <div className="flex gap-4 mb-1">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search quiz....."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-gray-400/40 rounded-full py-3 pl-12 pr-4 text-white placeholder-gray-300"
          />
        </div>
      </div>

      {loading ? (
        <p className="text-gray-300 mt-10">Loading scores...</p>
      ) : filteredScores.length === 0 ? (
        <p className="text-gray-300 mt-10">No quiz scores found.</p>
      ) : (
        <div className="space-y-4 mt-10">
          {filteredScores.map((item, index) => (
            <div key={index} className="bg-gray-400/40 rounded-2xl p-6">
              <h3 className="text-2xl font-serif mb-1">{item.name}</h3>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm">Score</p>
                  <p className="text-xl">
                    {item.earned_points} / {item.total_points}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm">Percentage</p>
                  <p className="text-xl">{item.percentage}%</p>
                </div>
                <div className="text-right">
                  <p className="text-sm">Submitted</p>
                  <p className="text-xl">
                    {new Date(item.submitted_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="w-full bg-gray-600/40 rounded-full h-2">
                <div
                  className="bg-black rounded-full h-2"
                  style={{ width: `${item.percentage}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyScore;
