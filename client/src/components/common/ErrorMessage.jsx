export default function ErrorMessage({ message, onRetry }) {
  return (
    <div
      className="alert alert-danger d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-0"
      role="alert"
    >
      <span>{message}</span>
      {onRetry && (
        <button
          type="button"
          className="btn btn-sm btn-outline-danger"
          onClick={onRetry}
        >
          Try again
        </button>
      )}
    </div>
  );
}
