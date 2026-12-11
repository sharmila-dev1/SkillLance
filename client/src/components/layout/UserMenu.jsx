import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FiChevronDown,
  FiFileText,
  FiGrid,
  FiLogOut,
  FiSettings,
} from "react-icons/fi";
import useAuth from "../../hooks/useAuth.js";
import { getErrorMessage } from "../../services/api.js";
import { getInitials } from "../../utils/format.js";
import {
  getAccountLinks,
  getDashboardPath,
  getWorkLinks,
} from "../../utils/roles.js";

export default function UserMenu({ onNavigate }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handleClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const closeAll = () => {
    setOpen(false);
    onNavigate?.();
  };

  const handleLogout = async () => {
    closeAll();
    try {
      await logout();
      toast.success("You have been logged out");
      navigate("/");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="fh-user-menu" ref={menuRef}>
      <button
        type="button"
        className="fh-user-trigger"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        <span className="fh-avatar fh-avatar-sm" aria-hidden="true">
          {getInitials(user.name)}
        </span>
        <span className="text-truncate">{user.name.split(" ")[0]}</span>
        <FiChevronDown aria-hidden="true" className="ms-auto" />
      </button>

      {open && (
        <div className="fh-user-dropdown">
          <div className="px-2 pb-2 mb-2 border-bottom">
            <div className="fw-semibold text-truncate">{user.name}</div>
            <div className="small text-muted text-capitalize">{user.role}</div>
          </div>
          <Link
            to={getDashboardPath(user.role)}
            className="fh-user-dropdown-item"
            onClick={closeAll}
          >
            <FiGrid aria-hidden="true" /> Dashboard
          </Link>
          {getWorkLinks(user.role).map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="fh-user-dropdown-item"
              onClick={closeAll}
            >
              <FiFileText aria-hidden="true" /> {link.label}
            </Link>
          ))}

          <div className="fh-user-dropdown-divider" role="separator" />
          {getAccountLinks(user.role).map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="fh-user-dropdown-item"
              onClick={closeAll}
            >
              <FiSettings aria-hidden="true" /> {link.label}
            </Link>
          ))}
          <div className="fh-user-dropdown-divider" role="separator" />
          
          <button
            type="button"
            className="fh-user-dropdown-item"
            onClick={handleLogout}
          >
            <FiLogOut aria-hidden="true" /> Log out
          </button>
        </div>
      )}
    </div>
  );
}
