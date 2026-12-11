import { Link } from "react-router-dom";
import PasswordForm from "../components/forms/PasswordForm.jsx";
import useAuth from "../hooks/useAuth.js";
import { formatDate } from "../utils/format.js";
import { getAccountLinks } from "../utils/roles.js";

export default function AccountSettingsPage() {
  const { user } = useAuth();
  const profileLink = getAccountLinks(user.role)[0].to;

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 820 }}>
        <h1 className="h2 mb-4">Account settings</h1>

        <section
          className="fh-card p-4 p-md-5 mb-4"
          aria-labelledby="account-heading"
        >
          <h2 className="h5 mb-3" id="account-heading">
            Your account
          </h2>
          <dl className="fh-facts fh-facts-inline mb-3">
            <div>
              <dt>Name</dt>
              <dd>{user.name}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd className="fh-prewrap">{user.email}</dd>
            </div>
            <div>
              <dt>Account type</dt>
              <dd className="text-capitalize">{user.role}</dd>
            </div>
            <div>
              <dt>Member since</dt>
              <dd>{formatDate(user.createdAt)}</dd>
            </div>
          </dl>
          <p className="small text-muted mb-0">
            Email and account type can't be changed. To change your name or
            other details,
            <Link to={profileLink}>edit your profile</Link>.
          </p>
        </section>

        <section
          className="fh-card p-4 p-md-5"
          aria-labelledby="password-heading"
        >
          <h2 className="h5 mb-3" id="password-heading">
            Change password
          </h2>
          <PasswordForm />
        </section>
      </div>
    </section>
  );
}
