import { useEffect, useState } from "react";
import { api, apiList } from "./client.js";

// Loads `path` and runs `map` on the response. Pass null to skip. `deps` re-runs it.
export function useFetch(path, deps = [], map = (x) => x, all = false) {
  const [state, setState] = useState({ data: null, loading: !!path, error: null });
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!path) { setState({ data: null, loading: false, error: null }); return; }
    let live = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    (all ? apiList(path) : api(path))
      .then((r) => live && setState({ data: map(r), loading: false, error: null }))
      .catch((e) => live && setState({ data: null, loading: false, error: e }));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, n, ...deps]);

  return {
    ...state,
    reload: () => setN((x) => x + 1),
    setData: (fn) => setState((s) => ({ ...s, data: typeof fn === "function" ? fn(s.data) : fn })),
  };
}
