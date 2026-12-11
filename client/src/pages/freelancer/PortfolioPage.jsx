import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import FormInput from "../../components/forms/FormInput.jsx";
import FormTextarea from "../../components/forms/FormTextarea.jsx";
import useAuth from "../../hooks/useAuth.js";
import { getErrorMessage } from "../../services/api.js";
import { updateMyProfile } from "../../services/userService.js";
import { validatePortfolio } from "../../utils/validators.js";

const MAX_ITEMS = 10;

let nextKey = 0;
const makeItem = (item = {}) => ({
  key: `item-${nextKey++}`,
  title: item.title ?? "",
  description: item.description ?? "",
  projectUrl: item.projectUrl ?? "",
  imageUrl: item.imageUrl ?? "",
});

export default function PortfolioPage() {
  const { user, updateUser } = useAuth();
  const [items, setItems] = useState(() =>
    (user.portfolio ?? []).map(makeItem),
  );
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const updateItem = (key, field, value) => {
    setItems((previous) =>
      previous.map((item) =>
        item.key === key ? { ...item, [field]: value } : item,
      ),
    );
    setErrors({});
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const validationErrors = validatePortfolio(items);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      const response = await updateMyProfile({
        portfolio: items.map((item) => ({
          title: item.title.trim(),
          description: item.description.trim(),
          projectUrl: item.projectUrl.trim(),
          imageUrl: item.imageUrl,
        })),
      });
      updateUser(response.data.user);
      toast.success("Portfolio saved");
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 820 }}>
        <h1 className="h2">My portfolio</h1>
        <p className="text-muted mb-4">
          Show clients your best work. You can add up to {MAX_ITEMS} projects.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          {formError && (
            <div className="alert alert-danger" role="alert">
              {formError}
            </div>
          )}

          {items.length === 0 && (
            <div className="fh-card p-4 text-muted mb-3">
              Your portfolio is empty. Add your first project below.
            </div>
          )}

          <div className="d-grid gap-3 mb-3">
            {items.map((item, index) => (
              <fieldset className="fh-card p-4" key={item.key}>
                <legend className="h6 float-none w-auto mb-3">
                  Project {index + 1}
                </legend>
                <FormInput
                  label="Title"
                  name={`title-${item.key}`}
                  value={item.title}
                  onChange={(event) =>
                    updateItem(item.key, "title", event.target.value)
                  }
                  error={errors[index]?.title}
                  maxLength={100}
                />
                <FormTextarea
                  label="Description (optional)"
                  name={`description-${item.key}`}
                  value={item.description}
                  onChange={(event) =>
                    updateItem(item.key, "description", event.target.value)
                  }
                  error={errors[index]?.description}
                  maxLength={1000}
                  rows={3}
                />
                <FormInput
                  label="Project link (optional)"
                  name={`url-${item.key}`}
                  type="url"
                  value={item.projectUrl}
                  onChange={(event) =>
                    updateItem(item.key, "projectUrl", event.target.value)
                  }
                  error={errors[index]?.projectUrl}
                  maxLength={500}
                  hint="A full link starting with https://"
                />
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => {
                    setItems((previous) =>
                      previous.filter((row) => row.key !== item.key),
                    );
                    setErrors({});
                  }}
                >
                  Remove project
                </button>
              </fieldset>
            ))}
          </div>

          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={() => setItems((previous) => [...previous, makeItem()])}
              disabled={items.length >= MAX_ITEMS}
            >
              Add a project
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    aria-hidden="true"
                  />
                  Saving...
                </>
              ) : (
                "Save portfolio"
              )}
            </button>
          </div>
        </form>

        <p className="mt-3 mb-0">
          <Link to={`/freelancers/${user._id}`}>View your public profile</Link>
        </p>
      </div>
    </section>
  );
}
