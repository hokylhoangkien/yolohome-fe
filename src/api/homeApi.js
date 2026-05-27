import axiosClient from "./axiosClient";

const homeApi = {
  // --- Quản lý thông tin & Thành viên ---
  getMyHomes: () => {
    return axiosClient.get("/homes");
  },

  getMembers: (homeId) => {
    return axiosClient.get(`/homes/${homeId}/members`);
  },

  addMember: (homeId, email, role) => {
    return axiosClient.post(`/homes/${homeId}/members`, {
      email,
      role,
    });
  },

  updateMemberRole: (homeId, userId, role) => {
    return axiosClient.patch(`/homes/${homeId}/members/${userId}/role`, {
      role,
    });
  },

  removeMember: (homeId, userId) => {
    return axiosClient.delete(`/homes/${homeId}/members/${userId}`);
  },

  // --- Dashboard & Sensors ---
  getMetrics: (homeId) => {
    return axiosClient.get(`/homes/${homeId}/metrics`);
  },

  getAllSensors: (homeId) => {
    return axiosClient.get(`/homes/${homeId}/sensor`);
  },

  getSensorHistory: (homeId, feed, limit = 20) => {
    return axiosClient.get(`/homes/${homeId}/sensor/${feed}/history`, {
      params: { limit },
    });
  },

  getSensorStats: (homeId, feed, from, to) => {
    return axiosClient.get(`/homes/${homeId}/sensor/${feed}/stats`, {
      params: { from, to },
    });
  },

  // --- Cài đặt & Điều khiển thiết bị ---
  getThresholds: (homeId) =>
    axiosClient.get(`/homes/${homeId}/settings/thresholds`),

  updateThresholds: (homeId, data) =>
    axiosClient.patch(`/homes/${homeId}/settings/thresholds`, data),

  sendCommand: (homeId, feed, command) => {
    return axiosClient.post(`/homes/${homeId}/device/command`, {
      feed,
      command,
    });
  },
};

export default homeApi;
