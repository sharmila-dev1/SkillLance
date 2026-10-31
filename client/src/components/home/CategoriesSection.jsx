import { Link } from "react-router-dom";
import {
  FiCode,
  FiPenTool,
  FiSmartphone,
  FiEdit3,
  FiTrendingUp,
  FiDatabase,
} from "react-icons/fi";
import SectionHeader from "../common/SectionHeader.jsx";
import { CATEGORIES } from "../../utils/constants.js";

const CATEGORY_ICONS = {
  "Web Development": FiCode,
  "UI/UX Design": FiPenTool,
  "Mobile App Development": FiSmartphone,
  "Content Writing": FiEdit3,
  "Digital Marketing": FiTrendingUp,
  "Data Entry": FiDatabase,
};

export default function CategoriesSection() {
  return (
    <section className="section section-alt">
      <div className="container">
        <SectionHeader
          title="Popular categories"
          subtitle="Explore projects in the most in-demand areas."
          centered
        />
        <div className="row g-3">
          {CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category];
            return (
              <div className="col-12 col-sm-6 col-lg-4" key={category}>
                <Link
                  to={`/projects?category=${encodeURIComponent(category)}`}
                  className="fh-card fh-card-hover fh-category"
                >
                  <span className="fh-category-icon">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  {category}
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
