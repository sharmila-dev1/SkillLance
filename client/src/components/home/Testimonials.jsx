import { FaStar } from "react-icons/fa";
import SectionHeader from "../common/SectionHeader.jsx";

const SAMPLE_TESTIMONIALS = [
  {
    quote:
      "I posted my project in the morning and had several strong proposals by the evening. Comparing them side by side made hiring easy.",
    name: "Sample Client A",
    role: "Startup founder",
  },
  {
    quote:
      "The project details were clear and the proposal process was simple. I landed my first contract within a week of joining.",
    name: "Sample Freelancer B",
    role: "Full-stack developer",
  },
  {
    quote:
      "Tracking the project from hiring to completion in one dashboard saved me a lot of back-and-forth messages.",
    name: "Sample Client C",
    role: "Marketing manager",
  },
];

export default function Testimonials() {
  return (
    <section className="section section-alt">
      <div className="container">
        <SectionHeader
          title="What users say"
          subtitle="Sample testimonials shown for demonstration. They are not from real customers."
          centered
        />
        <div className="row g-4">
          {SAMPLE_TESTIMONIALS.map((item) => (
            <div className="col-md-4" key={item.name}>
              <figure className="fh-card p-4 h-100 mb-0 d-flex flex-column">
                <div className="fh-rating mb-3" aria-label="5 out of 5 stars">
                  {[0, 1, 2, 3, 4].map((star) => (
                    <FaStar key={star} aria-hidden="true" />
                  ))}
                </div>
                <blockquote className="mb-4">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-auto">
                  <strong>{item.name}</strong>
                  <div className="small text-muted">{item.role}</div>
                  <span className="fh-chip fh-chip-muted mt-2">
                    Sample data
                  </span>
                </figcaption>
              </figure>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
