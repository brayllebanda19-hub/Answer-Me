import React from "react";
import { Route, Routes } from "react-router";
import Dashboard from "../components/teacher/dashboard/Dashboard";
import ProtectedTeacherRoute from "../protected-routes/ProtectedTeacherRoute";

const TeacherRoutes = () => {
  return (
    <Routes>
      <Route
        path="/teacher-dashboard"
        element={
          <ProtectedTeacherRoute>
            <Dashboard />
          </ProtectedTeacherRoute>
        }
      />
    </Routes>
  );
};

export default TeacherRoutes;
