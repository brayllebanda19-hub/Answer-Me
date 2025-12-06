import React from "react";
import { useNavigate } from "react-router";
import Student from "../../assets/images/student.jfif";
import Teacher from "../../assets/images/teacher.jfif";
import Logo from "../../assets/images/circle-logo.jfif";
import api from "../../services/axiosService";
const Header = ({ email, name, text, role }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post("/api/logout");
      localStorage.removeItem("auth_token");
      localStorage.removeItem("user");
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <div className="flex justify-between items-center mb-8 py-4">
      <div className="flex items-center gap-3">
        <div className="w-16 h-16 bg-green-700 rounded-full flex items-center justify-center overflow-clip">
          <img
            src={Logo}
            alt="Logo"
            className="w-full h-full rounded-full object-cover object-center"
          />
        </div>
        <div className="text-center">
          <div className="text-white text-lg">ANSWER</div>
          <div className="text-white text-lg">ME.</div>
        </div>
      </div>

      <div>
        <h1 className="text-white text-3xl font-serif">{text}</h1>
        <p className="text-white text-lg">Welcome back, {name}</p>
      </div>

      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-white rounded-full">
          <img
            src={role === "student" ? Student : Teacher}
            alt="Profile"
            className="w-full h-full rounded-full object-cover object-center"
          />
        </div>
        <span className="text-white">{email}</span>
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-green-400 rounded-lg text-gray-800 hover:bg-green-500 transition"
        >
          Log out
        </button>
      </div>
    </div>
  );
};

export default Header;
