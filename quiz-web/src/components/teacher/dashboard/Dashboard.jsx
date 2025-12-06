import { useState } from "react";
import CreateQuestions from "./CreateQuestions";
import QuizRoom from "./QuizRoom";
import Score from "./Score";
import Students from "./Students";
import Submissions from "./Submissions";
import Header from "../../ui/Header";

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("quizroom");
  const user = JSON.parse(localStorage.getItem("user"));

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-900 via-teal-800 to-teal-900 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <Header
          email={user.email}
          name={user.full_name}
          text={"Teacher Dashboard"}
          role={"teacher"}
        />

        {/* Navigation Tabs */}
        <div className="bg-gray-200 rounded-lg p-2 flex justify-between items-center gap-2 mb-8">
          <button
            onClick={() => setActiveTab("quizroom")}
            className={`px-6 py-3 rounded-lg text-lg font-serif transition ${
              activeTab === "quizroom" ? "bg-white" : "bg-transparent"
            }`}
          >
            Quiz Room
          </button>
          <button
            onClick={() => setActiveTab("students")}
            className={`px-6 py-3 rounded-lg text-lg font-serif transition ${
              activeTab === "students" ? "bg-white" : "bg-transparent"
            }`}
          >
            Students
          </button>
          <button
            onClick={() => setActiveTab("questions")}
            className={`px-6 py-3 rounded-lg text-lg font-serif transition ${
              activeTab === "questions" ? "bg-white" : "bg-transparent"
            }`}
          >
            Create Questions
          </button>
          <button
            onClick={() => setActiveTab("submissions")}
            className={`px-6 py-3 rounded-lg text-lg font-serif transition ${
              activeTab === "submissions" ? "bg-white" : "bg-transparent"
            }`}
          >
            Submissions
          </button>
        </div>

        {/* Content */}
        {activeTab === "quizroom" && <QuizRoom />}
        {activeTab === "students" && <Students />}
        {activeTab === "questions" && <CreateQuestions />}
        {activeTab === "submissions" && <Submissions />}
      </div>
    </div>
  );
};

export default Dashboard;
