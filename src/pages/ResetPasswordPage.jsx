// ResetPasswordPage.jsx

import React, { useState } from "react";

import { useNavigate, useParams } from "react-router-dom";

import bgHouse from "../assets/anhnenthe.jpg";

import authApi from "../api/authApi";

export default function ResetPasswordPage() {
  const { token } = useParams();

  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState("");

  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");

  const [successMsg, setSuccessMsg] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const handleResetPassword = async (e) => {
    e.preventDefault();

    setError("");

    setSuccessMsg("");

    // VALIDATE
    if (!newPassword || !confirmPassword) {
      setError("Vui lòng nhập đầy đủ thông tin!");

      return;
    }

    if (newPassword.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự!");

      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp!");

      return;
    }

    try {
      setIsLoading(true);

      // API
      const data = await authApi.resetPassword(token, newPassword);

      // SUCCESS
      setSuccessMsg(
        data.message || "Đổi mật khẩu thành công! Đang chuyển hướng...",
      );

      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      console.error("Reset password error:", err);

      const backendMessage = err.response?.data?.message;

      if (backendMessage === "Invalid or expired token") {
        setError("Link đổi mật khẩu không hợp lệ hoặc đã hết hạn!");
      } else {
        setError(backendMessage || "Có lỗi xảy ra. Vui lòng thử lại!");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full bg-cover bg-center bg-no-repeat flex items-center justify-center relative"
      style={{
        backgroundImage: `url(${bgHouse})`,
      }}
    >
      {/* OVERLAY */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />

      {/* RESET PASSWORD BOX */}
      <div className="relative z-10 w-full flex justify-center px-4 mt-8 md:mt-12">
        <div className="w-full max-w-[400px] p-8 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl text-center">
          {/* TITLE */}
          <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 via-blue-400 to-indigo-500 mb-2 tracking-wide">
            YoloHome IoT
          </h1>

          <p className="text-white/80 text-sm mb-6 font-medium tracking-wide">
            Đặt lại mật khẩu mới
          </p>

          {/* FORM */}
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <input
                type="password"
                placeholder="Mật khẩu mới"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="
                  w-full px-4 py-3 rounded-xl
                  bg-white/20 text-white
                  placeholder-white/70
                  border border-white/20
                  outline-none
                  focus:ring-2 focus:ring-cyan-400
                "
              />
            </div>

            <div>
              <input
                type="password"
                placeholder="Xác nhận mật khẩu"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="
                  w-full px-4 py-3 rounded-xl
                  bg-white/20 text-white
                  placeholder-white/70
                  border border-white/20
                  outline-none
                  focus:ring-2 focus:ring-cyan-400
                "
              />
            </div>

            {/* ERROR */}
            {error && (
              <div className="text-red-300 text-sm font-medium text-center">
                {error}
              </div>
            )}

            {/* SUCCESS */}
            {successMsg && (
              <div className="text-green-300 text-sm font-medium text-center">
                {successMsg}
              </div>
            )}

            {/* BUTTON */}
            <button
              type="submit"
              disabled={isLoading}
              className="
                w-full py-3 rounded-xl
                bg-gradient-to-r from-cyan-500 to-blue-600
                hover:opacity-90
                transition-all duration-300
                text-white font-bold shadow-lg
                disabled:opacity-50
              "
            >
              {isLoading ? "Đang cập nhật..." : "Đổi mật khẩu"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
