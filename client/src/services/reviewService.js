import api from "./api.js";

export const createReview = async (payload) => {
  const response = await api.post("/reviews", payload);
  return response.data;
};

export const getFreelancerReviews = async ({ freelancerId, ...params }) => {
  const response = await api.get(
    `/reviews/freelancer/${encodeURIComponent(freelancerId)}`,
    { params },
  );
  return response.data;
};

export const getGivenReviews = async (params) => {
  const response = await api.get("/reviews/given", { params });
  return response.data;
};

export const getAwaitingReview = async (params) => {
  const response = await api.get("/reviews/awaiting-review", { params });
  return response.data;
};
