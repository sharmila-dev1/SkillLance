import api from "./api.js";

export const createProposal = async (payload) => {
  const response = await api.post("/proposals", payload);
  return response.data;
};

export const getMyProposals = async (params) => {
  const response = await api.get("/proposals/my-proposals", { params });
  return response.data;
};

export const getProjectProposals = async ({ projectId, ...params }) => {
  const response = await api.get(
    `/proposals/project/${encodeURIComponent(projectId)}`,
    { params },
  );
  return response.data;
};

export const updateProposal = async (id, payload) => {
  const response = await api.put(
    `/proposals/${encodeURIComponent(id)}`,
    payload,
  );
  return response.data;
};

export const withdrawProposal = async (id) => {
  const response = await api.patch(
    `/proposals/${encodeURIComponent(id)}/withdraw`,
  );
  return response.data;
};

export const updateProposalStatus = async (id, status) => {
  const response = await api.patch(
    `/proposals/${encodeURIComponent(id)}/status`,
    { status },
  );
  return response.data;
};
