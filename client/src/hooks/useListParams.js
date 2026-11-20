import { useSearchParams } from "react-router-dom";
import { readPage, readParams } from "../utils/queryParams.js";

export default function useListParams(statusOptions) {
  const [searchParams, setSearchParams] = useSearchParams();

  const status =
    readParams(searchParams, [
      { name: "status", type: "select", options: statusOptions },
    ]).status ?? "";
  const page = readPage(searchParams);

  const setStatus = (value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set("status", value);
    else next.delete("status");
    next.delete("page"); // a new filter returns to page 1
    setSearchParams(next);
  };

  const setPage = (value) => {
    const next = new URLSearchParams(searchParams);
    if (value > 1) next.set("page", String(value));
    else next.delete("page");
    setSearchParams(next);
    window.scrollTo({ top: 0 });
  };

  return { status, page, setStatus, setPage };
}
