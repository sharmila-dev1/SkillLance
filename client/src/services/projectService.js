import api from "./api.js";

export const getFeaturedProjects = async () => {
  const response = await api.get("/projects", {
    params: { limit: 3, sort: "newest" },
  });
  return response.data;
};

export const getProjects = async (params) => {
  const response = await api.get("/projects", { params });
  return response.data;
};

export const getProjectById = async (id) => {
  const response = await api.get(`/projects/${encodeURIComponent(id)}`);
  return response.data;
};

export const getMyProjects = async (params) => {
  const response = await api.get("/projects/client/my-projects", { params });
  return response.data;
};
