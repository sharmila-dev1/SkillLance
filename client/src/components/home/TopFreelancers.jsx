import useFetch from "../../hooks/useFetch.js";
import { getTopFreelancers } from "../../services/userService.js";
import AsyncContent from "../common/AsyncContent.jsx";
import EmptyState from "../common/EmptyState.jsx";
import SectionHeader from "../common/SectionHeader.jsx";
import FreelancerCard from "../cards/FreelancerCard.jsx";

export default function TopFreelancers() {
  const { data, loading, error, refetch } = useFetch(getTopFreelancers);
  const freelancers = data?.data ?? [];

  return (
    <section className="section section-alt">
      <div className="container">
        <SectionHeader
          title="Top-rated freelancers"
          subtitle="Talented professionals ready to start on your project."
          actionTo="/freelancers"
          actionLabel="Browse freelancers"
        />
        <AsyncContent
          loading={loading}
          error={error}
          onRetry={refetch}
          isEmpty={freelancers.length === 0}
          emptyContent={
            <EmptyState
              title="No freelancers yet"
              message="Create a profile and be among the first freelancers on SkillLance."
              actionTo="/register?role=freelancer"
              actionLabel="Join as a freelancer"
            />
          }
        >
          <div className="row g-4">
            {freelancers.map((freelancer) => (
              <div className="col-sm-6 col-lg-3" key={freelancer._id}>
                <FreelancerCard freelancer={freelancer} />
              </div>
            ))}
          </div>
        </AsyncContent>
      </div>
    </section>
  );
}
