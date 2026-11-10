import { useId, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FiFilter } from "react-icons/fi";
import AsyncContent from "../common/AsyncContent.jsx";
import EmptyState from "../common/EmptyState.jsx";
import Pagination from "../common/Pagination.jsx";
import SearchBar from "../common/SearchBar.jsx";
import FilterPanel from "./FilterPanel.jsx";
import useFetch from "../../hooks/useFetch.js";
import { formatNumber } from "../../utils/format.js";
import { readPage, readParams } from "../../utils/queryParams.js";

const SEARCH_FIELD = { name: "search", type: "text", maxLength: 100 };

export default function ListingPage({
  title,
  subtitle,
  fetcher,
  filterFields,
  sortOptions,
  validateFilters,
  renderItem,
  noun,
  searchPlaceholder,
  searchLabel,
  emptyState,
  pageSize = 12,
  columnClass = "col-md-6 col-xl-4",
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const resultsRef = useRef(null);
  const sortId = useId();

  // to read everything from API
  const defaultSort = sortOptions[0].value;
  const sortField = { name: "sort", type: "select", options: sortOptions };
  const filters = readParams(searchParams, [
    SEARCH_FIELD,
    sortField,
    ...filterFields,
  ]);
  const page = readPage(searchParams);
  const sort = filters.sort ?? defaultSort;

  const activeCount = [SEARCH_FIELD, ...filterFields].filter(
    (field) => filters[field.name],
  ).length;

  // Fetch from the API
  const { data, loading, error, refetch } = useFetch(fetcher, {
    ...filters,
    page,
    limit: pageSize,
  });
  const items = data?.data ?? [];
  const pagination = data?.pagination;
  const total = pagination?.total ?? 0;

  // write changes back to the URL
  const updateParams = (changes, { keepPage = false } = {}) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "")
        next.delete(key);
      else next.set(key, String(value));
    });
    if (!keepPage) next.delete("page");
    setSearchParams(next);
  };

  const clearAll = () => setSearchParams({});

  const handleApplyFilters = (values) => {
    updateParams(
      Object.fromEntries(
        filterFields.map((field) => [field.name, values[field.name]]),
      ),
    );
    setFiltersOpen(false);
  };

  const handleSortChange = (event) => {
    const value = event.target.value;
    updateParams({ sort: value === defaultSort ? undefined : value });
  };

  const handlePageChange = (nextPage) => {
    updateParams(
      { page: nextPage === 1 ? undefined : nextPage },
      { keepPage: true },
    );
    resultsRef.current?.scrollIntoView();
  };

  const panelValues = Object.fromEntries(
    filterFields.map((field) => [field.name, filters[field.name] ?? ""]),
  );

  // Pick the right empty state
  const pageOutOfRange = items.length === 0 && total > 0;
  let emptyContent;
  if (pageOutOfRange) {
    emptyContent = (
      <EmptyState
        title="No results on this page"
        message="This page doesn't exist for the current search."
        actionLabel="Go to the first page"
        onAction={() => handlePageChange(1)}
      />
    );
  } else if (activeCount > 0) {
    emptyContent = (
      <EmptyState
        title={`No ${noun.plural} match your search`}
        message="Try removing a filter or searching for something broader."
        actionLabel="Clear all filters"
        onAction={clearAll}
      />
    );
  } else {
    emptyContent = <EmptyState {...emptyState} />;
  }

  return (
    <>
      <section className="fh-page-header">
        <div className="container">
          <h1 className="h2">{title}</h1>
          <p className="text-muted mb-4">{subtitle}</p>
          <div style={{ maxWidth: 680 }}>
            <SearchBar
              key={filters.search ?? ""}
              initialValue={filters.search ?? ""}
              onSearch={(query) => updateParams({ search: query })}
              placeholder={searchPlaceholder}
              label={searchLabel}
            />
          </div>
        </div>
      </section>

      <section className="py-4 py-lg-5">
        <div className="container">
          <div className="row g-4">
            <aside className="col-lg-3">
              <button
                type="button"
                className="btn btn-outline-primary w-100 mb-3 d-lg-none d-inline-flex align-items-center justify-content-center gap-2"
                aria-expanded={filtersOpen}
                aria-controls="filter-panel"
                onClick={() => setFiltersOpen((open) => !open)}
              >
                <FiFilter aria-hidden="true" />
                Filters
                {activeCount > 0 && (
                  <span className="badge text-bg-primary">{activeCount}</span>
                )}
              </button>

              <div
                id="filter-panel"
                className={filtersOpen ? "" : "d-none d-lg-block"}
              >
                <FilterPanel
                  key={JSON.stringify(panelValues)}
                  fields={filterFields}
                  values={panelValues}
                  validate={validateFilters}
                  onApply={handleApplyFilters}
                  onClear={clearAll}
                  canClear={activeCount > 0}
                />
              </div>
            </aside>

            <div className="col-lg-9">
              <div ref={resultsRef} className="fh-scroll-target" />

              <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-3">
                <p className="mb-0 text-muted" aria-live="polite">
                  {data && !loading && !error
                    ? `${formatNumber(total)} ${
                        total === 1 ? noun.singular : noun.plural
                      } found`
                    : "\u00A0"}
                </p>
                <div className="d-flex align-items-center gap-2">
                  <label
                    htmlFor={sortId}
                    className="small text-muted text-nowrap mb-0"
                  >
                    Sort by
                  </label>
                  <select
                    id={sortId}
                    className="form-select form-select-sm"
                    value={sort}
                    onChange={handleSortChange}
                  >
                    {sortOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <AsyncContent
                loading={loading}
                error={error}
                onRetry={refetch}
                isEmpty={items.length === 0}
                emptyContent={emptyContent}
              >
                <div className="row g-4">
                  {items.map((item) => (
                    <div className={columnClass} key={item._id}>
                      {renderItem(item)}
                    </div>
                  ))}
                </div>
                <Pagination
                  page={pagination?.page ?? page}
                  totalPages={pagination?.totalPages ?? 0}
                  onPageChange={handlePageChange}
                />
              </AsyncContent>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
