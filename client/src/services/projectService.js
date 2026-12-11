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

export const createProject = async (payload) => {
  const response = await api.post("/projects", payload);
  return response.data;
};

export const updateProject = async (id, payload) => {
  const response = await api.put(
    `/projects/${encodeURIComponent(id)}`,
    payload,
  );
  return response.data;
};

export const deleteProject = async (id) => {
  const response = await api.delete(`/projects/${encodeURIComponent(id)}`);
  return response.data;
};
