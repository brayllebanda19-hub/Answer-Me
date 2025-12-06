const TabNavigation = ({ activeTab, setActiveTab }) => (
  <div className="bg-gray-300 flex">
    {["Available Quizzes", "Quiz History"].map((tab) => (
      <button
        key={tab}
        onClick={() => setActiveTab(tab)}
        className={`flex-1 py-4 text-lg text-black font-serif ${
          activeTab === tab ? "bg-white" : "bg-gray-300 hover:bg-gray-200"
        }`}
      >
        {tab}
      </button>
    ))}
  </div>
);

export default TabNavigation;
