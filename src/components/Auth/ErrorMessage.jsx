// src/components/LoginPage/ErrorMessage.jsx
import React from "react";

export default function ErrorMessage({ message }) {
  if (!message) return null;
  return (
    <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm text-center animate-fadeIn">
      {message}
    </div>
  );
}
