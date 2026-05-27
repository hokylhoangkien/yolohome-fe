import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import RegisterForm from "../components/Auth/RegisterForm";

import bgHouse from "../assets/anhnenthe.jpg";

import authApi from "../api/authApi";

export default function RegisterPage() {
  const [error, setError] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (
    e,
    { name, email, password, confirmPassword },
  ) => {
    e.preventDefault();

    setError("");

    // VALIDATE
    if (!name || !email || !password) {
      setError("Vui lòng điền đầy đủ thông tin!");
      return;
    }

    if (password !== confirmPassword) {
      setError("Mật khẩu và xác nhận mật khẩu không khớp!");
      return;
    }

    setIsLoading(true);

    try {
      // REGISTER API
      const data = await authApi.register(name, email, password);

      console.log("REGISTER RESPONSE:", data);

      // SAVE TOKEN
      if (data?.token) {
        localStorage.setItem("token", data.token);
      }

      // REDIRECT
      navigate("/home");
    } catch (err) {
      console.error("Lỗi đăng ký:", err);

      const backendMessage = err.response?.data?.message;

      if (backendMessage === "USERNAME_EXISTED") {
        setError("Tên người dùng này đã tồn tại!");
      } else if (backendMessage === "EMAIL_EXISTED") {
        setError("Email này đã được đăng ký!");
      } else if (backendMessage === "Missing Essential Fields") {
        setError("Vui lòng nhập đầy đủ thông tin!");
      } else {
        setError(
          backendMessage || "Lỗi kết nối đến máy chủ. Vui lòng thử lại!",
        );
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

      {/* REGISTER BOX */}
      <div className="relative z-10 w-full flex justify-center px-4 mt-8 md:mt-12">
        <div className="w-full max-w-[400px] p-8 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl text-center">
          {/* TITLE */}
          <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 via-blue-400 to-indigo-500 mb-2 tracking-wide">
            YoloHome IoT
          </h1>

          <p className="text-white/80 text-sm mb-6 font-medium tracking-wide">
            Tạo tài khoản để điều khiển ngôi nhà của bạn
          </p>

          {/* REGISTER FORM */}
          <RegisterForm
            onRegister={handleRegister}
            isLoading={isLoading}
            error={error}
          />
        </div>
      </div>
    </div>
  );
}
