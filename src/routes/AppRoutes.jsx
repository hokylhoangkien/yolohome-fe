import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import HomePage from "../pages/HomePage";
import ForgotPasswordPage from "../pages/ForgotPasswordPage";
import AdminPage from "../pages/AdminPage";
import ResetPasswordPage from "../pages/ResetPasswordPage";
// Import component bảo vệ vừa tạo
import ProtectedRoute from "../routes/ProtectedRoute";

export default function AppRoutes() {
  return (
    <Routes>
      {/* CÁC TRANG PUBLIC (Không cần đăng nhập) */}
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
      {/* TRANG PRIVATE DÀNH CHO USER ĐÃ ĐĂNG NHẬP */}
      <Route
        path="/home"
        element={
          <ProtectedRoute>
            <HomePage />
          </ProtectedRoute>
        }
      />

      {/* TRANG PRIVATE CHỈ DÀNH CHO ADMIN */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="*"
        element={
          <div className="flex h-screen items-center justify-center text-3xl font-black text-slate-800 bg-sky-50">
            404 - KHÔNG TÌM THẤY TRANG
          </div>
        }
      />
    </Routes>
  );
}
