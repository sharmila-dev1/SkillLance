import { Link } from "react-router-dom";
import AsyncContent from "../../components/common/AsyncContent.jsx";
import ActivityFeed from "../../components/dashboard/ActivityFeed.jsx";
import ChartCard from "../../components/dashboard/ChartCard.jsx";
import EarningsChart from "../../components/dashboard/EarningsChart.jsx";
import StatCard from "../../components/dashboard/StatCard.jsx";
import StatusDoughnut from "../../components/dashboard/StatusDoughnut.jsx";
import useAuth from "../../hooks/useAuth.js";
import useFetch from "../../hooks/useFetch.js";
import { getFreelancerDashboard } from "../../services/dashboardService.js";
import {
  CONTRACT_STATUS_LABELS,
  PROPOSAL_STATUS_LABELS,
} from "../../utils/constants.js";
import { formatCurrency } from "../../utils/format.js";

export default function FreelancerDashboardPage() {
  const { user } = useAuth();
  const { data, loading, error, refetch } = useFetch(getFreelancerDashboard);
  const dashboard = data?.data;
  const stats = dashboard?.stats;
  const earnings = dashboard?.earnings;

  const profileIncomplete = !user.bio || !(user.skills?.length > 0);
  const hourlyCount = earnings
    ? earnings.hourlyCompleted + earnings.hourlyInProgress
    : 0;

  return (
    <section className="section">
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
          <div>
            <h1 className="h2 mb-1">Welcome back, {user.name.split(" ")[0]}</h1>
            <p className="text-muted mb-0">Here's how your work is going.</p>
          </div>
          <Link to="/projects" className="btn btn-primary">
            Browse projects
          </Link>
        </div>

        {profileIncomplete && (
          <div className="alert alert-info" role="status">
            Clients choose freelancers with complete profiles. Add a bio and
            your skills
            <Link to="/freelancer/profile">Complete your profile</Link>
          </div>
        )}

        <AsyncContent
          loading={loading}
          error={error}
          onRetry={refetch}
          isEmpty={!dashboard}
        >
          {dashboard && (
            <>
              <div className="row g-3 mb-4">
                <div className="col-6 col-md-4 col-xl-2">
                  <StatCard
                    label="Total proposals"
                    value={stats.totalProposals}
                    to="/freelancer/proposals"
                  />
                </div>
                <div className="col-6 col-md-4 col-xl-2">
                  <StatCard
                    label="Pending"
                    value={stats.pendingProposals}
                    to="/freelancer/proposals?status=pending"
                  />
                </div>
                <div className="col-6 col-md-4 col-xl-2">
                  <StatCard
                    label="Accepted"
                    value={stats.acceptedProposals}
                    to="/freelancer/proposals?status=accepted"
                  />
                </div>
                <div className="col-6 col-md-4 col-xl-2">
                  <StatCard
                    label="Active contracts"
                    value={stats.activeContracts}
                    to="/freelancer/contracts"
                  />
                </div>
                <div className="col-6 col-md-4 col-xl-2">
                  <StatCard
                    label="Completed"
                    value={stats.completedProjects}
                    to="/freelancer/completed"
                  />
                </div>
                <div className="col-6 col-md-4 col-xl-2">
                  <StatCard
                    label="Your rating"
                    value={
                      stats.reviewCount > 0
                        ? Number(stats.averageRating).toFixed(1)
                        : "–"
                    }
                    hint={
                      stats.reviewCount > 0
                        ? `${stats.reviewCount} ${stats.reviewCount === 1 ? "review" : "reviews"}`
                        : "No reviews yet"
                    }
                    to="/freelancer/reviews"
                  />
                </div>
              </div>

              <div className="row g-4 mb-4">
                <div className="col-lg-7">
                  <ChartCard title="Earnings overview">
                    <dl className="fh-facts fh-facts-inline mb-3">
                      <div>
                        <dt>Earned (completed, fixed-price)</dt>
                        <dd className="fs-4">
                          {formatCurrency(earnings.earnedFixed)}
                        </dd>
                      </div>
                      <div>
                        <dt>In progress (fixed-price)</dt>
                        <dd className="fs-4">
                          {formatCurrency(earnings.inProgressFixed)}
                        </dd>
                      </div>
                    </dl>
                    <EarningsChart monthly={earnings.monthly} />
                    <p className="small text-muted mt-3 mb-0">
                      Based on the budgets recorded in your contracts.
                      SkillLance doesn't process payments.
                      {hourlyCount > 0 &&
                        ` Your ${hourlyCount} hourly ${
                          hourlyCount === 1 ? "contract is" : "contracts are"
                        } not included, because an hourly budget is a rate, not a total.`}
                    </p>
                  </ChartCard>
                </div>
                <div className="col-lg-5">
                  <ChartCard title="Proposals by status">
                    <StatusDoughnut
                      title="Proposals by status"
                      counts={dashboard.proposalStatus}
                      labels={PROPOSAL_STATUS_LABELS}
                    />
                  </ChartCard>
                </div>
              </div>

              <div className="row g-4">
                <div className="col-lg-7">
                  <ChartCard title="Recent activity">
                    <ActivityFeed
                      items={dashboard.recentActivity}
                      perspective="freelancer"
                    />
                  </ChartCard>
                </div>
                <div className="col-lg-5">
                  <ChartCard title="Contracts by status">
                    <StatusDoughnut
                      title="Contracts by status"
                      counts={dashboard.contractStatus}
                      labels={CONTRACT_STATUS_LABELS}
                    />
                  </ChartCard>
                </div>
              </div>
            </>
          )}
        </AsyncContent>
      </div>
    </section>
  );
}
