import axiosClient from "./axiosClient";

const authApi = {
  login: (email, password) => {
    return axiosClient.post("/auth/login", { email, password });
  },

  register: (username, email, password) => {
    return axiosClient.post("/auth/signup", { username, email, password });
  },

  forgotPassword: (email) => {
    return axiosClient.post("/auth/forgot-password", { email });
  },

  resetPassword: (token, newPassword) => {
    return axiosClient.patch(`/auth/reset-password/${token}`, { newPassword });
  },

  getProfile: () => {
    return axiosClient.get("/auth/me");
  },
};

export default authApi;
