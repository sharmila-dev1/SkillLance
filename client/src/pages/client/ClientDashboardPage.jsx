import { Link } from "react-router-dom";
import AsyncContent from "../../components/common/AsyncContent.jsx";
import ActivityFeed from "../../components/dashboard/ActivityFeed.jsx";
import ChartCard from "../../components/dashboard/ChartCard.jsx";
import StatCard from "../../components/dashboard/StatCard.jsx";
import StatusDoughnut from "../../components/dashboard/StatusDoughnut.jsx";
import useAuth from "../../hooks/useAuth.js";
import useFetch from "../../hooks/useFetch.js";
import { getClientDashboard } from "../../services/dashboardService.js";
import {
  CONTRACT_STATUS_LABELS,
  PROJECT_STATUS_LABELS,
  PROPOSAL_STATUS_LABELS,
} from "../../utils/constants.js";

const RECEIVED_LABELS = Object.fromEntries(
  Object.entries(PROPOSAL_STATUS_LABELS).filter(([key]) => key !== "withdrawn"),
);

const plural = (count, singular, pluralForm) =>
  count === 1 ? singular : pluralForm;

export default function ClientDashboardPage() {
  const { user } = useAuth();
  const { data, loading, error, refetch } = useFetch(getClientDashboard);
  const dashboard = data?.data;
  const stats = dashboard?.stats;

  return (
    <section className="section">
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
          <div>
            <h1 className="h2 mb-1">Welcome back, {user.name.split(" ")[0]}</h1>
            <p className="text-muted mb-0">
              Here's what's happening with your projects.
            </p>
          </div>
          <Link to="/client/projects/new" className="btn btn-primary">
            Post a project
          </Link>
        </div>

        <AsyncContent
          loading={loading}
          error={error}
          onRetry={refetch}
          isEmpty={!dashboard}
        >
          {dashboard && (
            <>
              {stats.awaitingApproval > 0 && (
                <div className="alert alert-warning" role="status">
                  {stats.awaitingApproval}{" "}
                  {plural(
                    stats.awaitingApproval,
                    "project has",
                    "projects have",
                  )}{" "}
                  delivered work waiting for your approval.{" "}
                  <Link to="/client/contracts?status=delivered">
                    Review now
                  </Link>
                </div>
              )}
              {stats.awaitingReview > 0 && (
                <div className="alert alert-info" role="status">
                  {stats.awaitingReview} completed{" "}
                  {plural(stats.awaitingReview, "project is", "projects are")}{" "}
                  waiting for your review.{" "}
                  <Link to="/client/reviews">Write a review</Link>
                </div>
              )}

              <div className="row g-3 mb-4">
                <div className="col-6 col-md-4 col-xl">
                  <StatCard
                    label="Projects posted"
                    value={stats.totalProjects}
                    to="/client/projects"
                  />
                </div>
                <div className="col-6 col-md-4 col-xl">
                  <StatCard
                    label="Open projects"
                    value={stats.openProjects}
                    to="/client/projects?status=open"
                  />
                </div>
                <div className="col-6 col-md-4 col-xl">
                  <StatCard
                    label="Active contracts"
                    value={stats.activeContracts}
                    to="/client/contracts"
                  />
                </div>
                <div className="col-6 col-md-4 col-xl">
                  <StatCard
                    label="Completed projects"
                    value={stats.completedProjects}
                    to="/client/completed"
                  />
                </div>
                <div className="col-6 col-md-4 col-xl">
                  <StatCard
                    label="Proposals received"
                    value={stats.proposalsReceived}
                    hint={`${stats.pendingProposals} pending`}
                    to="/client/projects"
                  />
                </div>
              </div>

              <div className="row g-4 mb-4">
                <div className="col-lg-6">
                  <ChartCard title="Projects by status">
                    <StatusDoughnut
                      title="Projects by status"
                      counts={dashboard.projectStatus}
                      labels={PROJECT_STATUS_LABELS}
                    />
                  </ChartCard>
                </div>
                <div className="col-lg-6">
                  <ChartCard title="Proposals received">
                    <StatusDoughnut
                      title="Proposals received"
                      counts={dashboard.proposalStatus}
                      labels={RECEIVED_LABELS}
                    />
                  </ChartCard>
                </div>
              </div>

              <div className="row g-4">
                <div className="col-lg-7">
                  <ChartCard title="Recent activity">
                    <ActivityFeed
                      items={dashboard.recentActivity}
                      perspective="client"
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
