import AsyncContent from "../common/AsyncContent.jsx";
import EmptyState from "../common/EmptyState.jsx";
import Pagination from "../common/Pagination.jsx";
import StatusFilter from "../common/StatusFilter.jsx";
import ContractCard from "./ContractCard.jsx";
import useFetch from "../../hooks/useFetch.js";
import useListParams from "../../hooks/useListParams.js";
import { getMyContracts } from "../../services/contractService.js";

const PAGE_SIZE = 10;

export default function ContractListPage({
  title,
  subtitle,
  perspective,
  statusOptions,
  defaultStatus = "",
  emptyTitle,
  emptyMessage,
  emptyAction,
}) {
  const { status, page, setStatus, setPage } = useListParams(statusOptions);
  const activeStatus = status || defaultStatus;
  const showFilter = statusOptions.length > 1;

  const { data, loading, error, refetch } = useFetch(getMyContracts, {
    page,
    limit: PAGE_SIZE,
    ...(activeStatus && { status: activeStatus }),
  });
  const contracts = data?.data ?? [];
  const pagination = data?.pagination;
  const total = pagination?.total ?? 0;

  let emptyContent;
  if (contracts.length === 0 && total > 0) {
    emptyContent = (
      <EmptyState
        title="No results on this page"
        message="This page doesn't exist for the current filter."
        actionLabel="Go to the first page"
        onAction={() => setPage(1)}
      />
    );
  } else if (showFilter && activeStatus) {
    emptyContent = (
      <EmptyState
        title="No contracts with this status"
        message="Try a different status."
        {...(!defaultStatus && {
          actionLabel: "Show all contracts",
          onAction: () => setStatus(""),
        })}
      />
    );
  } else {
    emptyContent = (
      <EmptyState title={emptyTitle} message={emptyMessage} {...emptyAction} />
    );
  }

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 960 }}>
        <h1 className="h2">{title}</h1>
        <p className="text-muted mb-4">{subtitle}</p>

        {showFilter && (
          <StatusFilter
            label="Filter contracts by status"
            options={statusOptions}
            value={activeStatus}
            onChange={setStatus}
            showAll={!defaultStatus}
          />
        )}

        <AsyncContent
          loading={loading}
          error={error}
          onRetry={refetch}
          isEmpty={contracts.length === 0}
          emptyContent={emptyContent}
        >
          <div className="d-grid gap-3">
            {contracts.map((contract) => (
              <ContractCard
                key={contract._id}
                contract={contract}
                perspective={perspective}
              />
            ))}
          </div>
          <Pagination
            page={pagination?.page ?? page}
            totalPages={pagination?.totalPages ?? 0}
            onPageChange={setPage}
          />
        </AsyncContent>
      </div>
    </section>
  );
}
