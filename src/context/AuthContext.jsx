import React, { createContext, useState, useEffect, useContext } from "react";
import authApi from "../api/authApi"; // Đảm bảo đường dẫn này đúng

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUserLogin = async () => {
      const token = localStorage.getItem("token");

      // Nếu có token thì gọi API lấy profile
      if (token) {
        try {
          const profile = await authApi.getProfile();
          setUser(profile);
        } catch (error) {
          console.error("Lỗi xác thực (Token có thể đã hết hạn):", error);
          localStorage.removeItem("token");
          setUser(null);
        }
      } else {
        // Nếu không có token thì chắc chắn là chưa đăng nhập
        setUser(null);
      }

      // Xong bước kiểm tra thì tắt loading để app render
      setLoading(false);
    };

    checkUserLogin();
  }, []);

  const logout = () => {
    localStorage.removeItem("token"); // Xoá vé
    setUser(null); // Xoá thông tin user trong state
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
