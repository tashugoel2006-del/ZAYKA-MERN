import { useCallback, useEffect, useState } from "react";
import api from "../api.js";
export { api };
export const STEPS = ["Pending", "Confirmed", "Preparing", "Out for Delivery", "Delivered"];
export const errorText = (error) => error.response?.data?.message || "Request failed. Is the server running?";
export const date = (value) => (value ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—");

// Loads data and tracks loading and error states
export function useLoad(url, params = "") {
  const [state, setState] = useState({ data: null, loading: true, error: "" });
  const load = useCallback(async (signal) => {
    setState((old) => ({ ...old, loading: true, error: "" }));
    try {
      const response = await api.get(url + params, { signal });
      setState({ data: response.data.data, loading: false, error: "" });
    } catch (error) {
      if (!signal?.aborted) setState({ data: null, loading: false, error: errorText(error) });
    }
  }, [url, params]);

  useEffect(() => {
    const controller = new AbortController(); // ignores out-of-date responses
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  return { ...state, reload: () => load() };
}

export function State({ loading, error, data, reload, empty, children }) {
  if (error) return <p className="adm-error" role="alert">{error} <button onClick={reload}>Retry</button></p>;
  if (!data) return <p className="adm-note">{loading ? "Loading…" : ""}</p>;
  if (Array.isArray(data) && data.length === 0) return <p className="adm-note">{empty}</p>;
  return children;
}