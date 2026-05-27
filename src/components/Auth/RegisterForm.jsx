import React, { useState } from "react";
import { Mail, Lock, User } from "lucide-react";
import InputField from "./InputField";

export default function RegisterForm({ onRegister, isLoading, error }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  return (
    <form
      onSubmit={(e) =>
        onRegister(e, { name, email, password, confirmPassword })
      }
      className="space-y-4"
    >
      {/* Error */}
      {error && <p className="text-red-400 text-sm font-semibold">{error}</p>}

      <InputField
        label="Họ và tên"
        type="text"
        icon={User}
        placeholder="Nguyen Van A"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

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

      <InputField
        label="Xác nhận mật khẩu"
        type="password"
        icon={Lock}
        placeholder="••••••••"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
      />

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
        {isLoading ? "Đang đăng ký..." : "Đăng Ký"}
      </button>

      {/* Login redirect */}
      <p className="mt-6 text-black text-sm font-semibold tracking-wide text-center">
        Đã có tài khoản?{" "}
        <a href="/login" className="text-blue-400 font-bold hover:underline">
          Đăng nhập ngay
        </a>
      </p>
    </form>
  );
}
