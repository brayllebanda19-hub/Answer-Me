import { Route, Routes } from "react-router";
import Dashboard from "../components/student/dashboard/Dashboard";
import ProtectedStudentRoute from "../protected-routes/ProtectedStudentRoute";

const StudentRoutes = () => {
  return (
    <Routes>
      <Route
        path="/student-dashboard"
        element={
          <ProtectedStudentRoute>
            <Dashboard />
          </ProtectedStudentRoute>
        }
      />
    </Routes>
  );
};

export default StudentRoutes;
