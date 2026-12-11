import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage } from '../api/client.js';

/** Loads a GET endpoint and exposes { data, meta, loading, error, retry }. Pass url=null to skip. */
export function useApi(url, params) {
  const key = JSON.stringify(params || {});
  const [state, setState] = useState({ data: null, meta: null, loading: Boolean(url), error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!url) return undefined;
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    api
      .get(url, { params: JSON.parse(key), signal: controller.signal })
      .then((res) => setState({ data: res.data.data, meta: res.data.meta || null, loading: false, error: null }))
      .catch((err) => {
        if (controller.signal.aborted) return;
        setState((s) => ({ ...s, loading: false, error: errorMessage(err) }));
      });
    return () => controller.abort();
  }, [url, key, attempt]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);
  return { ...state, retry };
}
