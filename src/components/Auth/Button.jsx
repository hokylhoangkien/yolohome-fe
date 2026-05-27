// src/components/LoginPage/Button.jsx
import React from "react";

export default function Button({ children, loading, ...props }) {
  return (
    <button
      {...props}
      disabled={loading}
      className={`w-full text-white font-semibold py-2.5 rounded-lg transition duration-200 flex justify-center items-center shadow-md hover:shadow-lg ${
        loading
          ? "bg-blue-400 cursor-not-allowed"
          : "bg-blue-600 hover:bg-blue-700"
      }`}
    >
      {loading ? "Đang xử lý..." : children}
    </button>
  );
}
