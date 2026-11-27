import { useCallback, useEffect, useRef, useState } from "react";
import { toApiError } from "./errors";

interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  status: number | null;
}

export function useAsync<T>(
  loader: () => Promise<T>,
  deps: readonly unknown[],
) {
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    loading: true,
    error: null,
    status: null,
  });
  const [tick, setTick] = useState(0);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null, status: null }));
    loaderRef
      .current()
      .then((data) => {
        if (!cancelled)
          setState({ data, loading: false, error: null, status: null });
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        const err = toApiError(e);
        setState((s) => ({
          ...s,
          loading: false,
          error: err.message,
          status: err.status,
        }));
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}
