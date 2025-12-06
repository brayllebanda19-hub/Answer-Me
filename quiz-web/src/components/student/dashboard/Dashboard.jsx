import React, { useEffect, useState } from "react";
import Header from "../../ui/Header";
import TabNavigation from "./TabNavigation";
import StatsCard from "./StatsCard";
import AvailableQuizzes from "./AvailableQuizzes";
import MyScore from "./MyScore";
import QuizHistory from "./QuizHistory";
import api from "../../../services/axiosService";

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("Available Quizzes");
  const [quizzes, setQuizzes] = useState([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
  });
  const [search, setSearch] = useState("");
  const [statsData, setStatsData] = useState(null);
  const [loading, setLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem("user"));

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await api.get("/api/stats-card");
      console.log(response.data);
      if (response.data.success) {
        setStatsData(response.data.data);
      }
    } catch (err) {
      console.error("Error fetching stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // const quizzes = [
  //   {
  //     title: "Mathematics Quiz 2",
  //     description: "Advance sigebra and geometry problem",
  //     subject: "Math",
  //     duration: "10mins",
  //     questions: "10 Questions",
  //     date: "2025 12 01",
  //     points: "15points",
  //     status: "available",
  //   },
  //   {
  //     title: "Science Quiz 2",
  //     subject: "Science",
  //     duration: "10mins",
  //     questions: "10 Questions",
  //     date: "2025 12 01",
  //     points: "15points",
  //     status: "completed",
  //   },
  //   {
  //     title: "History Quiz 2",
  //     subject: "History",
  //     duration: "10mins",
  //     questions: "10 Questions",
  //     date: "2025 12 01",
  //     points: "15points",
  //     status: "available",
  //   },
  // ];

  const loadQuizzes = async (page = 1, search = "") => {
    const res = await api.get(
      `/api/display-quizzes?page=${page}&search=${search}`
    );

    setQuizzes(res.data.data);
    console.log(res.data.data);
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

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearch(value);
    loadQuizzes(1, value);
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-indigo-900 via-teal-800 to-emerald-900 text-white p-4">
      <div className="max-w-7xl mx-auto">
        <Header
          email={user.email}
          name={user.full_name}
          text={"Student Dashboard"}
          role={"student"}
        />
        <TabNavigation activeTab={activeTab} setActiveTab={setActiveTab} />
        {loading ? (
          <p className="w-full mt-2 text-center text-xl">Loading...</p>
        ) : (
          <StatsCard stats={statsData[activeTab]} />
        )}

        {activeTab === "Available Quizzes" && (
          <AvailableQuizzes
            quizzes={quizzes}
            pagination={pagination}
            loadQuizzes={loadQuizzes}
            handleSearch={handleSearch}
            search={search}
            fetchStats={fetchStats}
          />
        )}
        {activeTab === "Quiz History" && <QuizHistory />}
      </div>
    </div>
  );
};

export default Dashboard;
