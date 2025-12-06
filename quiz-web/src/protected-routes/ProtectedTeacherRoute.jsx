import React from "react";
import { Navigate } from "react-router";

const ProtectedTeacherRoute = ({ children }) => {
  const token = localStorage.getItem("auth_token");
  const user = JSON.parse(localStorage.getItem("user"));

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (token && user?.role != "teacher") {
    return <Navigate to="/student-dashboard" replace />;
  }

  return children;
};

export default ProtectedTeacherRoute;
