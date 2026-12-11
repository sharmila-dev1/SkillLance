import api from "./api.js";

export const getTopFreelancers = async () => {
  const response = await api.get("/users/freelancers", {
    params: { limit: 4, sort: "rating" },
  });
  return response.data;
};

export const getFreelancers = async (params) => {
  const response = await api.get("/users/freelancers", { params });
  return response.data;
};

export const getFreelancerById = async (id) => {
  const response = await api.get(
    `/users/freelancers/${encodeURIComponent(id)}`,
  );
  return response.data;
};

export const updateMyProfile = async (payload) => {
  const response = await api.put("/users/me", payload);
  return response.data;
};

export const changePassword = async (payload) => {
  const response = await api.put("/users/me/password", payload);
  return response.data;
};
