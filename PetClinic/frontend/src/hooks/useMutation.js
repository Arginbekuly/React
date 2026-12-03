import { useRef, useState } from "react";
import { apiMessage } from "./useApi.js";

export function useMutation() {
    const busy = useRef(false);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");

    async function run(request, onSuccess) {
        if (busy.current) return;
        busy.current = true;
        setPending(true);
        setError("");
        try {
            const response = await request();
            onSuccess?.(response.data);
        } catch (failure) {
            setError(apiMessage(failure));
        } finally {
            busy.current = false;
            setPending(false);
        }
    }

    return { run, pending, error };
}
