import api from "./api.js";

export const getPlatformStats = async () => {
  const response = await api.get("/stats");
  return response.data;
};
