import { useEffect, useState, useRef } from "react";
import { Users, Search } from "lucide-react";
import api from "../../../services/axiosService";

const Students = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(false);

  const debounceRef = useRef(null);

  // Load students from backend
  const loadStudents = async (page = 1, searchTerm = "") => {
    try {
      setLoading(true);
      const res = await api.get("/api/takers", {
        params: { page, search: searchTerm },
      });

      const data = res.data.data;

      setStudents(data.data || data); // adjust if response structure
      setPagination({
        current_page: data.current_page,
        last_page: data.last_page,
      });
    } catch (error) {
      console.error("Failed to load students:", error);
      setStudents([]);
      setPagination({});
    } finally {
      setLoading(false);
    }
  };

  // Search handler with debounce
  const handleSearch = (e) => {
    const value = e.target.value;
    setSearch(value);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      loadStudents(1, value);
    }, 500);
  };

  useEffect(() => {
    loadStudents();
  }, []);

  return (
    <div>
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-white text-2xl font-serif mb-2">Students</h2>
          <p className="text-white">
            Manage your students and view their performance.
          </p>
        </div>
      </div>

      {/* SEARCH */}
      <div className="bg-gray-300 rounded-lg p-6">
        <div className="mb-4">
          <div className="relative">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              size={20}
            />
            <input
              type="text"
              placeholder="Search Students"
              className="w-full pl-12 pr-4 py-3 rounded-lg bg-gray-400 text-white placeholder-gray-200"
              value={search}
              onChange={handleSearch}
            />
          </div>
        </div>

        {/* TABLE */}
        <div className="bg-gray-400 rounded-lg overflow-hidden ">
          <div className="grid grid-cols-4 p-4 font-serif">
            <div>Name</div>
            <div>Email</div>
            <div>Enrolled Date</div>
            <div>Quizzes Taken</div>
          </div>

          {loading ? (
            <div className="p-4 text-center text-white">Loading...</div>
          ) : students.length === 0 ? (
            <div className="p-4 text-center text-white">No students found.</div>
          ) : (
            students.map((item, index) => (
              <div
                key={index}
                className="bg-gray-500 p-4 grid grid-cols-4 items-center border-b border-gray-600 text-gray-100"
              >
                <div>{item.user.full_name}</div>
                <div>{item.user.email}</div>
                <div>{item.created_at?.slice(0, 10)}</div>
                <div>{item.quizzes_taken || 0}</div>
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
                onClick={() => loadStudents(i + 1, search)}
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

export default Students;
