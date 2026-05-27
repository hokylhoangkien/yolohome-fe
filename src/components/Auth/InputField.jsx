import React from "react";

export default function InputField({ icon: Icon, label, ...props }) {
  return (
    <div className="w-full text-left mb-4">
      <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">
        {label}
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Icon className="h-5 w-5 text-blue-500" />
        </div>
        <input
          {...props}
          className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all text-gray-700 placeholder-gray-400"
        />
      </div>
    </div>
  );
}
