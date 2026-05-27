import React, { useState } from "react";
import { Mail, Lock } from "lucide-react";
import InputField from "./InputField";

export default function LoginForm({ onLogin, isLoading, error }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form
      onSubmit={(e) => onLogin(e, { email, password })}
      className="space-y-4"
    >
      {/* Hiển thị lỗi */}
      {error && <p className="text-red-400 text-sm font-semibold">{error}</p>}

      <InputField
        label="Email"
        type="email"
        icon={Mail}
        placeholder="user01@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <InputField
        label="Mật khẩu"
        type="password"
        icon={Lock}
        placeholder="••••••••"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      {/* Tùy chọn Quên mật khẩu (Chuẩn bị cho API forgot-password của bạn) */}
      <div className="text-right">
        <a
          href="/forgot-password"
          className="text-sm text-blue-600 font-bold hover:underline"
        >
          Quên mật khẩu?
        </a>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="
          w-full mt-4 py-3.5 
          bg-blue-500 hover:bg-blue-600
          text-white font-bold text-lg
          rounded-xl shadow-md
          transition-all active:scale-95
          disabled:opacity-50
        "
      >
        {isLoading ? "Đang đăng nhập..." : "Đăng Nhập"}
      </button>

      {/* Chuyển hướng sang trang Đăng ký */}
      <p className="mt-6 text-black text-sm font-semibold tracking-wide text-center">
        Chưa có tài khoản?{" "}
        <a href="/register" className="text-blue-600 font-bold hover:underline">
          Đăng ký ngay
        </a>
      </p>
    </form>
  );
}
