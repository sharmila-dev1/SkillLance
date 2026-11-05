import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import AuthCard from "../../components/forms/AuthCard.jsx";
import FormInput from "../../components/forms/FormInput.jsx";
import RoleSelector from "../../components/forms/RoleSelector.jsx";
import useAuth from "../../hooks/useAuth.js";
import { getErrorMessage, getFieldErrors } from "../../services/api.js";
import { ROLE_OPTIONS } from "../../utils/constants.js";
import { validateRegister } from "../../utils/validators.js";

export default function RegisterPage() {
  const { register } = useAuth();
  const [searchParams] = useSearchParams();

  // The homepage buttons link to /register?role=client or ?role=freelancer
  const roleFromUrl = searchParams.get("role");
  const initialRole = ROLE_OPTIONS.some(
    (option) => option.value === roleFromUrl,
  )
    ? roleFromUrl
    : "";

  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: initialRole,
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const validationErrors = validateRegister(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      const user = await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        role: values.role,
      });
      toast.success(`Account created. Welcome, ${user.name}!`);
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      setErrors(fieldErrors);
      if (Object.keys(fieldErrors).length === 0) {
        setFormError(getErrorMessage(error));
      }
      setSubmitting(false);
    }
  };

  return (
    <AuthCard
      title="Create your account"
      subtitle="Join SkillLance to hire talent or find work."
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
        </>
      }
    >
      {formError && (
        <div className="alert alert-danger" role="alert">
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <RoleSelector
          value={values.role}
          onChange={handleChange}
          error={errors.role}
        />
        <FormInput
          label="Full name"
          name="name"
          value={values.name}
          onChange={handleChange}
          error={errors.name}
          autoComplete="name"
          maxLength={60}
        />
        <FormInput
          label="Email"
          name="email"
          type="email"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="email"
        />
        <FormInput
          label="Password"
          name="password"
          type="password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          hint="At least 8 characters, with a letter and a number."
          autoComplete="new-password"
          maxLength={72}
        />
        <FormInput
          label="Confirm password"
          name="confirmPassword"
          type="password"
          value={values.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          autoComplete="new-password"
          maxLength={72}
        />

        <button
          type="submit"
          className="btn btn-primary btn-lg w-100 mt-2"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <span
                className="spinner-border spinner-border-sm me-2"
                aria-hidden="true"
              />
              Creating account...
            </>
          ) : (
            "Create account"
          )}
        </button>
      </form>
    </AuthCard>
  );
}
