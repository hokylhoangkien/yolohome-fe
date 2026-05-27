import React, { useState } from "react";
import { Mail } from "lucide-react";
import InputField from "./InputField"; // Dùng chung component InputField của bạn

export default function ForgotPasswordForm({
  onSubmit,
  isLoading,
  error,
  successMsg,
}) {
  const [email, setEmail] = useState("");

  return (
    <form onSubmit={(e) => onSubmit(e, email)} className="space-y-4">
      {/* Hiển thị lỗi (Màu đỏ) */}
      {error && <p className="text-red-500 text-sm font-bold">{error}</p>}

      {/* Hiển thị thành công (Màu xanh) */}
      {successMsg && (
        <div className="p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg text-sm font-bold">
          {successMsg}
        </div>
      )}

      <InputField
        label="Nhập Email đã đăng ký"
        type="email"
        icon={Mail}
        placeholder="user01@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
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
        {isLoading ? "Đang gửi email..." : "Gửi Link Khôi Phục"}
      </button>

      {/* Nút quay lại đăng nhập */}
      <p className="mt-6 text-black text-sm font-semibold tracking-wide text-center">
        Nhớ lại mật khẩu rồi?{" "}
        <a href="/login" className="text-blue-600 font-bold hover:underline">
          Quay lại đăng nhập
        </a>
      </p>
    </form>
  );
}
