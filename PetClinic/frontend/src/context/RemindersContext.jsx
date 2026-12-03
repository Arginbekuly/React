import { createContext, useContext, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useApi } from "../hooks/useApi.js";
import { useMutation } from "../hooks/useMutation.js";
import { clinicApi, readClinic } from "../services/clinicApi.js";

const RemindersContext = createContext(null);

export function RemindersProvider({ active, children }) {
    const { pathname } = useLocation();
    const lastPath = useRef(pathname);
    const result = useApi(active ? "/notifications" : null, readClinic, { keepDataDuringReload: true });
    const { reload, updateData } = result;
    const action = useMutation();

    useEffect(() => {
        if (active && pathname === "/notifications" && lastPath.current !== pathname) reload();
        lastPath.current = pathname;
    }, [active, pathname, reload]);

    useEffect(() => {
        if (!active) return;
        const refreshWhenVisible = () => {
            if (document.visibilityState === "visible") reload();
        };
        const timer = window.setInterval(refreshWhenVisible, 15000);
        document.addEventListener("visibilitychange", refreshWhenVisible);
        return () => {
            window.clearInterval(timer);
            document.removeEventListener("visibilitychange", refreshWhenVisible);
        };
    }, [active, reload]);

    function markRead(id, category) {
        const request = category === "appointments" ? clinicApi.markAppointmentNotificationRead : clinicApi.markReminderRead;
        action.run(() => request(id), () => {
            updateData(current => {
                const updated = {
                    ...current,
                    [category]: current[category].map(item => item.id === id ? { ...item, read: true } : item)
                };
                return { ...updated, unread: [...updated.items, ...(updated.appointments ?? [])].filter(item => !item.read).length };
            });
            reload();
        });
    }

    return <RemindersContext.Provider value={{ result, markRead, pending: action.pending, error: action.error }}>
        {children}
    </RemindersContext.Provider>;
}

export function useReminders() {
    return useContext(RemindersContext);
}
