import { useCallback, useEffect, useRef, useState } from 'react';
import { isAbortError } from '../api/ApiError';

const abortable = (promise, signal) =>
  new Promise((resolve, reject) => {
    if (signal.aborted) return reject(new DOMException('Request aborted', 'AbortError'));
    const onAbort = () => reject(new DOMException('Request aborted', 'AbortError'));
    signal.addEventListener('abort', onAbort, { once: true });
    promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', onAbort));
  });

export const useFetch = (fetcher, key, { enabled = true } = {}) => {
  const [state, setState] = useState({ data: null, loading: enabled, error: null });
  const [reloadToken, setReloadToken] = useState(0);
  const latestRequest = useRef(0);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  useEffect(() => {
    if (!enabled) {
      setState({ data: null, loading: false, error: null });
      return undefined;
    }
    const requestId = latestRequest.current + 1;
    latestRequest.current = requestId;
    const controller = new AbortController();
    setState((previous) => ({ data: previous.data, loading: true, error: null }));

    abortable(fetcherRef.current(), controller.signal)
      .then((data) => {
        if (requestId === latestRequest.current) setState({ data, loading: false, error: null });
      })
      .catch((error) => {
        if (isAbortError(error) || requestId !== latestRequest.current) return;
        setState({ data: null, loading: false, error });
      });

    return () => controller.abort();
  }, [key, enabled, reloadToken]);

  const refetch = useCallback(() => setReloadToken((token) => token + 1), []);

  return { ...state, refetch };
};
