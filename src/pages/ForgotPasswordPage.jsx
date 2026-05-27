// ForgotPasswordPage.jsx

import React, { useState } from "react";

import ForgotPasswordForm from "../components/Auth/ForgotPasswordForm";

import bgHouse from "../assets/anhnenthe.jpg";

import authApi from "../api/authApi";

export default function ForgotPasswordPage() {
  const [error, setError] = useState("");

  const [successMsg, setSuccessMsg] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const handleForgotPassword = async (e, email) => {
    e.preventDefault();

    setError("");

    setSuccessMsg("");

    // VALIDATE
    if (!email) {
      setError("Vui lòng nhập địa chỉ email của bạn!");

      return;
    }

    setIsLoading(true);

    try {
      // API
      const data = await authApi.forgotPassword(email);

      // SUCCESS
      setSuccessMsg(
        data.message ||
          "Vui lòng kiểm tra email của bạn để lấy link đổi mật khẩu!",
      );
    } catch (err) {
      console.error("Lỗi gửi email:", err);

      const backendMessage = err.response?.data?.message;

      if (backendMessage === "The email does not exist") {
        setError("Email này chưa được đăng ký trong hệ thống!");
      } else {
        setError(backendMessage || "Có lỗi xảy ra. Vui lòng thử lại sau!");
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

      {/* FORGOT PASSWORD BOX */}
      <div className="relative z-10 w-full flex justify-center px-4 mt-8 md:mt-12">
        <div className="w-full max-w-[400px] p-8 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl text-center">
          {/* TITLE */}
          <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 via-blue-400 to-indigo-500 mb-2 tracking-wide">
            YoloHome IoT
          </h1>

          <p className="text-white/80 text-sm mb-6 font-medium tracking-wide">
            Khôi phục mật khẩu tài khoản
          </p>

          {/* FORM */}
          <ForgotPasswordForm
            onSubmit={handleForgotPassword}
            isLoading={isLoading}
            error={error}
            successMsg={successMsg}
          />
        </div>
      </div>
    </div>
  );
}
