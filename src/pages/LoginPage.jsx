import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import LoginForm from "../components/Auth/LoginForm";

import bgHouse from "../assets/anhnenthe.jpg";

import authApi from "../api/authApi";

import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [error, setError] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const { setUser } = useAuth();

  const handleLogin = async (e, { email, password }) => {
    e.preventDefault();

    setError("");

    // VALIDATE
    if (!email || !password) {
      setError("Vui lòng nhập đầy đủ email và mật khẩu!");

      return;
    }

    setIsLoading(true);

    try {
      // LOGIN API
      const data = await authApi.login(email, password);

      console.log("LOGIN RESPONSE:", data);

      // CHECK TOKEN
      if (data?.token) {
        localStorage.setItem("token", data.token);
      }

      // SAVE USER
      if (data?.user) {
        setUser(data.user);
      }

      // LẤY ROLE
      const userRole = data?.user?.role || data?.role || "user";

      console.log("USER ROLE:", userRole);

      // REDIRECT THEO ROLE
      if (userRole === "admin") {
        navigate("/admin");
      } else {
        navigate("/home");
      }
    } catch (err) {
      console.error("Lỗi đăng nhập:", err);

      const backendMessage = err.response?.data?.message;

      if (backendMessage === "Invalid credentials") {
        setError("Email hoặc mật khẩu không chính xác!");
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

      {/* LOGIN BOX */}
      <div className="relative z-10 w-full flex justify-center px-4 mt-8 md:mt-12">
        <div className="w-full max-w-[400px] p-8 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl text-center">
          {/* TITLE */}
          <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 via-blue-400 to-indigo-500 mb-2 tracking-wide">
            YoloHome IoT
          </h1>

          <p className="text-white/80 text-sm mb-6 font-medium tracking-wide">
            Đăng nhập để điều khiển ngôi nhà của bạn
          </p>

          {/* LOGIN FORM */}
          <LoginForm
            onLogin={handleLogin}
            isLoading={isLoading}
            error={error}
          />
        </div>
      </div>
    </div>
  );
}
