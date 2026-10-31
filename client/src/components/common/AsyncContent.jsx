import Spinner from "./Spinner.jsx";
import ErrorMessage from "./ErrorMessage.jsx";

// Decides what to show: spinner, error, empty state, or the real content.
export default function AsyncContent({
  loading,
  error,
  onRetry,
  isEmpty,
  emptyContent,
  children,
}) {
  if (loading) return <Spinner />;
  if (error) return <ErrorMessage message={error} onRetry={onRetry} />;
  if (isEmpty) return emptyContent;
  return children;
}
