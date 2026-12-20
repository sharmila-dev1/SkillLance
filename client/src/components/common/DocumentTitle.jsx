import { useEffect } from "react";
import { matchPath, useLocation } from "react-router-dom";

const SITE_NAME = "SkillLance";
const DEFAULT_TITLE = `${SITE_NAME} | Hire talent. Find work.`;

const TITLES = [
  ["/", null],
  ["/projects", "Browse projects"],
  ["/projects/:id", "Project details"],
  ["/freelancers", "Find freelancers"],
  ["/freelancers/:id", "Freelancer profile"],
  ["/about", "About"],
  ["/contact", "Contact"],
  ["/login", "Log in"],
  ["/register", "Create your account"],
  ["/contracts/:id", "Contract details"],
  ["/account/settings", "Account settings"],
  ["/client/dashboard", "Client dashboard"],
  ["/client/projects", "My projects"],
  ["/client/projects/new", "Post a project"],
  ["/client/projects/:id/edit", "Edit project"],
  ["/client/projects/:projectId/proposals", "Received proposals"],
  ["/client/contracts", "Hired freelancers"],
  ["/client/completed", "Completed projects"],
  ["/client/reviews", "Reviews and ratings"],
  ["/client/profile", "Edit profile"],
  ["/freelancer/dashboard", "Freelancer dashboard"],
  ["/freelancer/proposals", "My proposals"],
  ["/freelancer/contracts", "Active projects"],
  ["/freelancer/completed", "Completed projects"],
  ["/freelancer/reviews", "Reviews and ratings"],
  ["/freelancer/profile", "Edit profile"],
  ["/freelancer/portfolio", "My portfolio"],
];

function getTitle(pathname) {
  const match = TITLES.find(([pattern]) => matchPath(pattern, pathname));
  if (!match) return `Page not found | ${SITE_NAME}`;
  return match[1] ? `${match[1]} | ${SITE_NAME}` : DEFAULT_TITLE;
}

export default function DocumentTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = getTitle(pathname);
  }, [pathname]);

  return null;
}
