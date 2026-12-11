import api from "./api.js";

export const getClientDashboard = async () => {
  const response = await api.get("/dashboard/client");
  return response.data;
};

export const getFreelancerDashboard = async () => {
  const response = await api.get("/dashboard/freelancer");
  return response.data;
};