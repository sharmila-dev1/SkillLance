import { useEffect, useRef, useState } from "react";
import { FiMail } from "react-icons/fi";
import FormInput from "../../components/forms/FormInput.jsx";
import FormTextarea from "../../components/forms/FormTextarea.jsx";
import useAuth from "../../hooks/useAuth.js";
import { CONTACT_EMAIL } from "../../utils/constants.js";
import { validateContact } from "../../utils/validators.js";

function buildMailto({ name, email, subject, message }) {
  const params = new URLSearchParams({
    subject: subject.trim() || `Message from ${name.trim()}`,
    body: `${message.trim()}\n\n${name.trim()} (${email.trim()})`,
  });
  return `mailto:${CONTACT_EMAIL}?${params.toString().replace(/\+/g, "%20")}`;
}

export default function ContactPage() {
  const { user } = useAuth();
  const [values, setValues] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(null);
  const confirmationRef = useRef(null);

  useEffect(() => {
    if (submitted) confirmationRef.current?.focus();
  }, [submitted]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateContact(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitted(values);
  };

  return (
    <>
      <section className="fh-page-header">
        <div className="container" style={{ maxWidth: 960 }}>
          <h1 className="h2">Contact us</h1>
          <p className="text-muted mb-0">
            Questions or feedback? We'd like to hear from you.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: 960 }}>
          <div className="row g-4">
            <div className="col-lg-7">
              <div className="fh-card p-4 p-md-5">
                {submitted ? (
                  <div role="status">
                    <h2 className="h4" ref={confirmationRef} tabIndex={-1}>
                      Your message is ready
                    </h2>
                    <p className="text-muted">
                      SkillLance is a portfolio project and has no mail service,
                      so <strong>nothing was sent</strong>. To deliver your
                      message, open it in your email app:
                    </p>
                    <div className="d-flex flex-wrap gap-2">
                      <a
                        href={buildMailto(submitted)}
                        className="btn btn-primary"
                      >
                        Open in my email app
                      </a>
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => setSubmitted(null)}
                      >
                        Edit message
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate>
                    <div className="alert alert-info" role="note">
                      This form checks your message, then lets you send it from
                      your own email app. It doesn't send anything itself.
                    </div>

                    <div className="row">
                      <div className="col-md-6">
                        <FormInput
                          label="Your name"
                          name="name"
                          value={values.name}
                          onChange={handleChange}
                          error={errors.name}
                          autoComplete="name"
                          maxLength={60}
                        />
                      </div>
                      <div className="col-md-6">
                        <FormInput
                          label="Email"
                          name="email"
                          type="email"
                          value={values.email}
                          onChange={handleChange}
                          error={errors.email}
                          autoComplete="email"
                        />
                      </div>
                    </div>
                    <FormInput
                      label="Subject (optional)"
                      name="subject"
                      value={values.subject}
                      onChange={handleChange}
                      error={errors.subject}
                      maxLength={100}
                    />
                    <FormTextarea
                      label="Message"
                      name="message"
                      value={values.message}
                      onChange={handleChange}
                      error={errors.message}
                      hint="At least 20 characters."
                      maxLength={1500}
                      rows={6}
                    />
                    <button type="submit" className="btn btn-primary">
                      Continue
                    </button>
                  </form>
                )}
              </div>
            </div>

            <aside className="col-lg-5">
              <div className="fh-card p-4">
                <h2 className="h6 mb-3">Other ways to reach us</h2>
                <p className="d-flex align-items-center gap-2 mb-2">
                  <FiMail aria-hidden="true" />
                  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                </p>
                <p className="small text-muted mb-0">
                  This address is a placeholder. Contact details on this site
                  are not monitored.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
