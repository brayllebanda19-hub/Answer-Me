import { Navigate } from "react-router";

const GuestOnlyRoutes = ({ children }) => {
  const token = localStorage.getItem("auth_token");
  const user = JSON.parse(localStorage.getItem("user"));

  if (token && user?.role != "student") {
    return <Navigate to="/teacher-dashboard" replace />;
  }

  if (token && user?.role != "teacher") {
    return <Navigate to="/student-dashboard" replace />;
  }

  return children;
};

export default GuestOnlyRoutes;
