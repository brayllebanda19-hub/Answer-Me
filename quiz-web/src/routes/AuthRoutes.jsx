import React from "react";
import GuestOnlyRoutes from "../protected-routes/GuestOnlyRoutes";
import Login from "../components/auth/Login";
import SignUp from "../components/auth/SignUp";
import { Navigate, Route, Routes } from "react-router";

const AuthRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route
        path="/login"
        element={
          <GuestOnlyRoutes>
            <Login />
          </GuestOnlyRoutes>
        }
      />
      <Route
        path="/signup"
        element={
          <GuestOnlyRoutes>
            <SignUp />
          </GuestOnlyRoutes>
        }
      />
    </Routes>
  );
};

export default AuthRoutes;
