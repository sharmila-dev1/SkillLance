import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "../services/api.js";

export default function useFetch(fetcher, params) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const paramsKey = JSON.stringify(params ?? null);

  useEffect(() => {
    let ignore = false; // ignore results from outdated requests
    setLoading(true);
    setError("");

    fetcher(JSON.parse(paramsKey) ?? undefined)
      .then((result) => {
        if (!ignore) setData(result);
      })
      .catch((err) => {
        if (!ignore) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [fetcher, paramsKey, reloadKey]);

  const refetch = useCallback(() => setReloadKey((key) => key + 1), []);

  return { data, loading, error, refetch };
}
