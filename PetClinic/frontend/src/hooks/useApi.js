import { useCallback, useEffect, useState } from "react";
import { readClinic } from "../services/clinicApi.js";

export function apiMessage(error) {
    return error.publicMessage || error.response?.data?.message
        || (error.response ? "The request could not be completed." : "Could not reach PetClinic. Check your connection.");
}

export function useApi(path, request = readClinic, { keepDataDuringReload = false } = {}) {
    const [result, setResult] = useState(null);
    const [revision, setRevision] = useState(0);
    const reload = useCallback(() => setRevision(value => value + 1), []);
    const updateData = useCallback(change => setResult(current =>
        current?.path === path && current.data ? { ...current, data: change(current.data) } : current
    ), [path]);

    useEffect(() => {
        if (!path) return;
        const controller = new AbortController();
        Promise.resolve().then(() => {
            if (!controller.signal.aborted) return request(path, controller.signal);
        }).then(
            data => {
                if (!controller.signal.aborted) setResult({ path, revision, data });
            },
            error => {
                if (!controller.signal.aborted) setResult({ path, revision, error: apiMessage(error) });
            }
        );
        window.addEventListener("online", reload);
        return () => {
            controller.abort();
            window.removeEventListener("online", reload);
        };
    }, [path, reload, request, revision]);

    const ready = result?.path === path && (result.revision === revision || (keepDataDuringReload && result.data != null));
    return { data: ready ? result.data : null, error: ready ? result.error : "", loading: Boolean(path) && !ready, reload, updateData };
}
