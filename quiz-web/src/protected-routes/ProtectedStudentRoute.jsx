import { Navigate } from "react-router";

const ProtectedStudentRoute = ({ children }) => {
  const token = localStorage.getItem("auth_token");
  const user = JSON.parse(localStorage.getItem("user"));

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (token && user?.role != "student") {
    return <Navigate to="/teacher-dashboard" replace />;
  }

  return children;
};

export default ProtectedStudentRoute;
