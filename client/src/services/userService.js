import api from "./api.js";

export const getTopFreelancers = async () => {
  const response = await api.get("/users/freelancers", {
    params: { limit: 4, sort: "rating" },
  });
  return response.data;
};
