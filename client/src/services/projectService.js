import api from "./api.js";

export const getFeaturedProjects = async () => {
  const response = await api.get("/projects", {
    params: { limit: 3, sort: "newest" },
  });
  return response.data;
};
