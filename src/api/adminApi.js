import axiosClient from "./axiosClient";

const adminApi = {
  getAllUsers: () => {
    return axiosClient.get("/admin/users");
  },

  createHomeForUser: (userId, homeData) => {
    return axiosClient.post(`/admin/homes/user/${userId}`, homeData);
  },

  deleteHome: (homeId) => {
    return axiosClient.delete(`/admin/homes/${homeId}`);
  },
};

export default adminApi;
