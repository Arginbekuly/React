
import { Navigate, Outlet } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useOnlineStatus } from "../hooks/useOnlineStatus.js";

export default function ProtectedRoute({ roles }) {

    const { user, loading } = useAuth();
    const online = useOnlineStatus();
    if (!online) {
        return <section className="mx-auto max-w-2xl px-6 py-16">
            <h1 className="text-3xl font-bold">You’re offline</h1>
            <p className="mt-2">Reconnect to view or update private clinic information.</p>
        </section>;
    }

    if (loading) {

        return (
            <div className="flex min-h-[70vh] items-center justify-center">

                <LoaderCircle
                    size={40}
                    className="animate-spin text-emerald-600"
                />

            </div>
        );

    }

    if (!user) {

        return <Navigate to="/login" replace />;

    }

    if (roles && !roles.includes(user.role)) {

        return <Navigate to="/dashboard" replace />;

    }

    return <Outlet />;

}
