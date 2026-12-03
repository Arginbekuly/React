import { Outlet } from 'react-router-dom'
import Navbar from './Navbar';
import Footer from './Footer';
import { useOnlineStatus } from '../../hooks/useOnlineStatus.js';
import { useAuth } from '../../hooks/useAuth.js';
import { RemindersProvider } from '../../context/RemindersContext.jsx';

export default function MainLayout() {
    const online = useOnlineStatus();
    const { user } = useAuth();
    return (
        <RemindersProvider key={user ? user.id + ":" + user.role : "guest"} active={online && user?.role === "OWNER"}>
            <div className="flex min-h-screen flex-col bg-slate-50">
                <Navbar />
                <p role="status" className={online ? "sr-only" : "bg-amber-100 px-4 py-2 text-center text-sm font-medium text-amber-950"}>
                    {online ? "Online" : "Offline. Saved public information may be out of date."}
                </p>
                <main className="flex-1">
                    <Outlet />
                </main>
                <Footer />
            </div>
        </RemindersProvider>
    );
}
