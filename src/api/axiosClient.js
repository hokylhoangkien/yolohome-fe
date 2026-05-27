import axios from "axios";

const axiosClient = axios.create({
  baseURL: "http://localhost:4000/api", // Đổi cổng nếu backend của bạn dùng port khác
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor: Trước khi gửi request đi
axiosClient.interceptors.request.use(
  (config) => {
    // Lấy token từ localStorage (hoặc cookies tuỳ bạn lưu)
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Interceptor: Sau khi nhận response về
axiosClient.interceptors.response.use(
  (response) => {
    // Tự động bóc luôn data ra, vào file API không cần gọi response.data nữa
    if (response && response.data) {
      return response.data;
    }
    return response;
  },
  (error) => {
    // Ném lỗi ra để component React dùng try/catch bắt được
    throw error;
  },
);

export default axiosClient;
