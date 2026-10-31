import SectionHeader from "../common/SectionHeader.jsx";

const STEPS = [
  {
    title: "Create your account",
    text: "Sign up as a client to hire, or as a freelancer to find work.",
  },
  {
    title: "Post or browse projects",
    text: "Clients describe what they need. Freelancers search and filter open projects.",
  },
  {
    title: "Send and review proposals",
    text: "Freelancers pitch with a cover letter, price and timeline. Clients compare them.",
  },
  {
    title: "Hire and track progress",
    text: "Accept a proposal, follow the project to completion and leave a review.",
  },
];

export default function HowItWorks() {
  return (
    <section className="section">
      <div className="container">
        <SectionHeader
          title="How SkillLance works"
          subtitle="From idea to delivered project in four simple steps."
          centered
        />
        <div className="row g-4">
          {STEPS.map((step, index) => (
            <div className="col-sm-6 col-lg-3" key={step.title}>
              <div className="fh-step">
                <div className="fh-step-number" aria-hidden="true">
                  {index + 1}
                </div>
                <h3 className="h5">{step.title}</h3>
                <p className="text-muted mb-0">{step.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
