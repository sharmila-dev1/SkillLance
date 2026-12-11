export const getDashboardPath = (role) =>
  role === "client" ? "/client/dashboard" : "/freelancer/dashboard";

export const getWorkLinks = (role) =>
  role === "client"
    ? [
        { to: "/client/projects", label: "My projects" },
        { to: "/client/contracts", label: "Hired freelancers" },
        { to: "/client/completed", label: "Completed projects" },
        { to: "/client/reviews", label: "Reviews and ratings" },
      ]
    : [
        { to: "/freelancer/proposals", label: "My proposals" },
        { to: "/freelancer/contracts", label: "Active projects" },
        { to: "/freelancer/completed", label: "Completed projects" },
        { to: "/freelancer/reviews", label: "Reviews and ratings" },
      ];

export const getAccountLinks = (role) =>
  role === "client"
    ? [
        { to: "/client/profile", label: "Edit profile" },
        { to: "/account/settings", label: "Account settings" },
      ]
    : [
        { to: "/freelancer/profile", label: "Edit profile" },
        { to: "/freelancer/portfolio", label: "My portfolio" },
        { to: "/account/settings", label: "Account settings" },
      ];
