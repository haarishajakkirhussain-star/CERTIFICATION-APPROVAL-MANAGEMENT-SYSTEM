
import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import AuthPage from "./pages/AuthPage";
import ApplicantDashboard from "./pages/ApplicantDashboard";
import VerifierDashboard from "./pages/VerifierDashboard";

function HomeRedirect() {
  const { user } = useAuth();

  return (
    <Navigate
      to={
        user
          ? user.role === "VERIFIER"
            ? "/verifier"
            : "/applicant"
          : "/login"
      }
      replace
    />
  );
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />

        <Route element={<ProtectedRoute role="APPLICANT" />}>
          <Route
            path="/applicant"
            element={<ApplicantDashboard />}
          />
        </Route>

        <Route element={<ProtectedRoute role="VERIFIER" />}>
          <Route
            path="/verifier"
            element={<VerifierDashboard />}
          />
        </Route>

        <Route path="*" element={<HomeRedirect />} />
      </Routes>
    </Layout>
  );
}
