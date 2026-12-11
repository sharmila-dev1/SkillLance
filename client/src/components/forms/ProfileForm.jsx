import { useState } from "react";
import toast from "react-hot-toast";
import FormInput from "./FormInput.jsx";
import FormSelect from "./FormSelect.jsx";
import FormTextarea from "./FormTextarea.jsx";
import SkillsInput from "./SkillsInput.jsx";
import useAuth from "../../hooks/useAuth.js";
import { getErrorMessage, getFieldErrors } from "../../services/api.js";
import { updateMyProfile } from "../../services/userService.js";
import { EXPERIENCE_OPTIONS } from "../../utils/constants.js";
import { validateProfile } from "../../utils/validators.js";

export default function ProfileForm() {
  const { user, updateUser } = useAuth();
  const isFreelancer = user.role === "freelancer";

  const [values, setValues] = useState({
    name: user.name ?? "",
    location: user.location ?? "",
    profileImage: user.profileImage ?? "",
    bio: user.bio ?? "",
    hourlyRate: user.hourlyRate ? String(user.hourlyRate) : "",
    experienceLevel: user.experienceLevel ?? "",
    skills: user.skills ?? [],
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const setField = (name, value) => {
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  };
  const handleChange = (event) =>
    setField(event.target.name, event.target.value);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const validationErrors = validateProfile(values, isFreelancer);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const payload = {
      name: values.name.trim(),
      location: values.location.trim(),
      profileImage: values.profileImage.trim(),
      bio: values.bio.trim(),
    };
    if (isFreelancer) {
      Object.assign(payload, {
        skills: values.skills,
        hourlyRate:
          values.hourlyRate.trim() === "" ? 0 : Number(values.hourlyRate),
        experienceLevel: values.experienceLevel,
      });
    }

    setSubmitting(true);
    try {
      const response = await updateMyProfile(payload);
      updateUser(response.data.user); // the navbar updates instantly
      toast.success("Profile saved");
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      setErrors(fieldErrors);
      const hasVisibleField = Object.keys(fieldErrors).some(
        (key) => key in values,
      );
      if (!hasVisibleField) setFormError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {formError && (
        <div className="alert alert-danger" role="alert">
          {formError}
        </div>
      )}

      <div className="row">
        <div className="col-md-6">
          <FormInput
            label="Full name"
            name="name"
            value={values.name}
            onChange={handleChange}
            error={errors.name}
            maxLength={60}
            autoComplete="name"
          />
        </div>
        <div className="col-md-6">
          <FormInput
            label="Location"
            name="location"
            value={values.location}
            onChange={handleChange}
            error={errors.location}
            maxLength={100}
            hint="City and country, e.g. Coimbatore, India"
          />
        </div>
      </div>

      <FormInput
        label="Profile image link"
        name="profileImage"
        type="url"
        value={values.profileImage}
        onChange={handleChange}
        error={errors.profileImage}
        maxLength={500}
        hint="A link to an image hosted online. File uploads aren't supported yet."
      />

      <FormTextarea
        label="Bio"
        name="bio"
        value={values.bio}
        onChange={handleChange}
        error={errors.bio}
        maxLength={1000}
        rows={5}
        hint={
          isFreelancer
            ? "Tell clients about your experience and what you do best."
            : "Tell freelancers about you or your company."
        }
      />

      {isFreelancer && (
        <>
          <SkillsInput
            label="Skills"
            value={values.skills}
            onChange={(skills) => setField("skills", skills)}
            error={errors.skills}
          />

          <div className="row">
            <div className="col-md-6">
              <FormInput
                label="Hourly rate ($/hr)"
                name="hourlyRate"
                type="number"
                value={values.hourlyRate}
                onChange={handleChange}
                error={errors.hourlyRate}
                min={0}
                max={10000}
                step="any"
                inputMode="decimal"
                hint="Leave empty if you prefer not to show a rate."
              />
            </div>
            <div className="col-md-6">
              <FormSelect
                label="Experience level"
                name="experienceLevel"
                value={values.experienceLevel}
                onChange={handleChange}
                options={EXPERIENCE_OPTIONS}
                error={errors.experienceLevel}
                placeholder="Not set"
              />
            </div>
          </div>
        </>
      )}

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? (
          <>
            <span
              className="spinner-border spinner-border-sm me-2"
              aria-hidden="true"
            />
            Saving...
          </>
        ) : (
          "Save profile"
        )}
      </button>
    </form>
  );
}
