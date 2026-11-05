import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export const getErrorMessage = (error) => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.request && !error.response) {
    return "Can't reach the server. Please try again in a moment.";
  }
  return error?.message || "Something went wrong. Please try again.";
};

export const getFieldErrors = (error) => {
  const list = error?.response?.data?.errors;
  if (!Array.isArray(list)) return {};

  return list.reduce((fieldErrors, { field, message }) => {
    if (field && !fieldErrors[field]) fieldErrors[field] = message;
    return fieldErrors;
  }, {});
};

export default api;
