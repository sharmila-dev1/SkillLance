import api from "./api.js";

export const getMyContracts = async (params) => {
  const response = await api.get("/contracts/my-contracts", { params });
  return response.data;
};

export const getContractById = async (id) => {
  const response = await api.get(`/contracts/${encodeURIComponent(id)}`);
  return response.data;
};

export const updateContractStatus = async (id, status) => {
  const response = await api.patch(
    `/contracts/${encodeURIComponent(id)}/status`,
    { status },
  );
  return response.data;
};
