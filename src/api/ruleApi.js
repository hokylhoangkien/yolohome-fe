import axiosClient from "./axiosClient";

const ruleApi = {
  getRules: (homeId) => {
    return axiosClient.get(`/homes/${homeId}/rules`);
  },

  createRule: (homeId, ruleData) => {
    return axiosClient.post(`/homes/${homeId}/rules`, ruleData);
  },

  updateRule: (ruleId, ruleData) => {
    return axiosClient.put(`/rules/${ruleId}`, ruleData);
  },

  deleteRule: (ruleId) => {
    return axiosClient.delete(`/rules/${ruleId}`);
  },
};

export default ruleApi;
