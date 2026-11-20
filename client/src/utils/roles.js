export const getDashboardPath = (role) =>
  role === "client" ? "/client/dashboard" : "/freelancer/dashboard";

export const getWorkLink = (role) =>
  role === "client"
    ? { to: "/client/projects", label: "My projects" }
    : { to: "/freelancer/proposals", label: "My proposals" };
