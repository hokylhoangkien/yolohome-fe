import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user } = useAuth();

  // 1. CHƯA ĐĂNG NHẬP
  if (!user) {
    console.log("🚫 [ProtectedRoute] Không có user -> Đá ra /login");
    return <Navigate to="/login" replace />;
  }

  // 2. DEBUG XEM BIẾN USER ĐANG CÓ GÌ BÊN TRONG
  console.log("🔥 [ProtectedRoute] Data User hiện tại là:", user);
  console.log("🔥 [ProtectedRoute] Route này yêu cầu Roles:", allowedRoles);

  // 3. CHECK ROLE NẾU ĐƯỢC YÊU CẦU
  if (allowedRoles && allowedRoles.length > 0) {
    // Thử lấy role từ nhiều field khác nhau (đề phòng API trả về nested)
    // Nếu API của bạn trả về user.data.role thì phải sửa ở đây nhé!
    let userRole = user.role || user.userRole || user.type || user.permission;

    // Nếu object user bị bọc trong "data" hoặc "user" (Ví dụ: user.user.role)
    if (!userRole && user.user && user.user.role) userRole = user.user.role;
    if (!userRole && user.data && user.data.role) userRole = user.data.role;

    // Chốt lại role cuối cùng tìm được
    const finalRole = userRole ? String(userRole).toLowerCase() : "";

    console.log(
      "🔥 [ProtectedRoute] Role rút trích ra được là:",
      finalRole === "" ? "KHÔNG TÌM THẤY ROLE" : finalRole,
    );

    // Nếu mảng allowedRoles KHÔNG chứa cái finalRole -> Đá về Home
    if (!allowedRoles.includes(finalRole)) {
      console.log(
        `🚫 [ProtectedRoute] Role "${finalRole}" KHÔNG CÓ QUYỀN vào đây. Bị đá về /home!`,
      );
      alert("Bạn không đủ quyền truy cập khu vực này!");
      return <Navigate to="/home" replace />;
    }
  }

  // Hợp lệ -> Cho qua
  console.log("✅ [ProtectedRoute] Hợp lệ! Cho phép vào Component.");
  return children;
}
