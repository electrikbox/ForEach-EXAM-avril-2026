import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import AuthLayout from "./components/AuthLayout";
import GuestRoute from "./components/GuestRoute";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import SessionListPage from "./pages/SessionListPage";
import MyReservationsPage from "./pages/MyReservationsPage";
import CoachPlanningPage from "./pages/CoachPlanningPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import AdminSessionsPage from "./pages/AdminSessionsPage";
import { useAuth } from "./composables/useAuth";

function AppRoutes() {
  const { isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <Routes>
      {/* Routes publiques */}
      <Route element={<GuestRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
      </Route>

      {/* Routes protégées avec Layout */}
      <Route element={<Layout />}>
        {/* Client */}
        <Route element={<ProtectedRoute roles={["CLIENT"]} />}>
          <Route path="/sessions" element={<SessionListPage />} />
          <Route path="/my-reservations" element={<MyReservationsPage />} />
        </Route>

        {/* Coach */}
        <Route element={<ProtectedRoute roles={["COACH"]} />}>
          <Route path="/coach/planning" element={<CoachPlanningPage />} />
        </Route>

        {/* Admin */}
        <Route element={<ProtectedRoute roles={["ADMIN"]} />}>
          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="/admin/sessions" element={<AdminSessionsPage />} />
        </Route>
      </Route>

      {/* Redirections */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
