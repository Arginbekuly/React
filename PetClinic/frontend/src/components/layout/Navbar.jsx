
import { useState } from "react";

import {
    Link,
    NavLink,
    useNavigate
} from "react-router-dom";

import {
    PawPrint,
    Menu,
    X,
    User,
    ChevronDown,
    LayoutDashboard,
    LogOut
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import { useReminders } from "../../context/RemindersContext.jsx";

function NavLabel({ link, unread }) {
    if (link.path !== "/notifications" || !unread) return link.name;
    return <span className="inline-flex items-center gap-1.5">
        {link.name}
        <span className="rounded-full bg-emerald-700 px-1.5 py-0.5 text-xs font-semibold text-white" aria-hidden="true">
            {unread > 99 ? "99+" : unread}
        </span>
        <span className="sr-only">{unread} unread</span>
    </span>;
}

export default function Navbar() {

    const [isOpen, setIsOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [error, setError] = useState("");

    const { user, logout, loading } = useAuth();
    const unread = useReminders().result.data?.unread ?? 0;

    const navigate = useNavigate();

    const publicLinks = [
        { name: "Home", path: "/" },
        { name: "About", path: "/about" },
        { name: "Veterinarians", path: "/veterinarians" }
    ];

    const ownerLinks = [
        { name: "Dashboard", path: "/dashboard" },
        { name: "My Pets", path: "/pets" },
        { name: "Veterinarians", path: "/veterinarians" },
        { name: "Appointments", path: "/appointments" },
        { name: "Notifications", path: "/notifications" }
    ];

    const vetLinks = [
        { name: "Dashboard", path: "/dashboard" },
        { name: "My Patients", path: "/pets" },
        { name: "Appointments", path: "/appointments" },
        { name: "Medical Records", path: "/medical-records" }
    ];

    const adminLinks = [
        { name: "Dashboard", path: "/dashboard" },
        { name: "Users", path: "/admin/users" },
        { name: "Pets", path: "/pets" },
        { name: "Veterinarians", path: "/admin/veterinarians" },
        { name: "Appointments", path: "/appointments" }
    ];

    let links = publicLinks;

    if (user?.role === "OWNER") {
        links = ownerLinks;
    }

    if (user?.role === "VET") {
        links = vetLinks;
    }

    if (user?.role === "ADMIN") {
        links = adminLinks;
    }

    const handleLogout = async () => {
        setError("");

        try {

            await logout();

            setProfileOpen(false);
            setIsOpen(false);

            navigate("/login", { replace: true });

        } catch {

            setError("Unable to sign out. Please try again.");

        }
    };

    return (
        <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">

            <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">

                {/* Logo */}

                <Link
                    to="/"
                    className="flex items-center gap-3"
                >
                    <div className="rounded-xl bg-emerald-500 p-2.5 text-white">
                        <PawPrint size={26} />
                    </div>

                    <span className="text-2xl font-bold text-slate-900">
                        Pet<span className="text-emerald-500">Clinic</span>
                    </span>
                </Link>

                {/* Desktop Navigation */}

                <div className="hidden items-center gap-6 lg:flex">

                    {links.map((link) => (

                        <NavLink
                            key={link.path}
                            to={link.path}
                            end={link.path === "/"}
                            className={({ isActive }) =>
                                `font-medium transition ${
                                    isActive
                                        ? "text-emerald-600"
                                        : "text-slate-600 hover:text-emerald-600"
                                }`
                            }
                        >
                            <NavLabel link={link} unread={unread} />
                        </NavLink>

                    ))}

                </div>

                {/* Authentication */}

                <div className="hidden items-center gap-4 lg:flex">

                    {!loading && !user && (
                        <>
                            <Link
                                to="/login"
                                className="font-medium text-slate-700 hover:text-emerald-600"
                            >
                                Login
                            </Link>

                            <Link
                                to="/signup"
                                className="rounded-xl bg-emerald-600 px-5 py-3 font-medium text-white hover:bg-emerald-700"
                            >
                                Sign Up
                            </Link>
                        </>
                    )}

                    {!loading && user && (

                        <div className="relative">

                            <button
                                type="button"
                                aria-expanded={profileOpen}
                                onClick={() => setProfileOpen(!profileOpen)}
                                className="flex cursor-pointer items-center gap-3"
                            >

                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                                    <User size={22} />
                                </div>

                                <span className="font-medium text-slate-800">
                                    {user.fullName}
                                </span>

                                <ChevronDown
                                    size={18}
                                    className="text-slate-500"
                                />

                            </button>

                            {/* Profile Dropdown */}

                            {profileOpen && (

                                <div className="absolute right-0 mt-4 w-64 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">

                                    <div className="border-b border-slate-200 p-3">

                                        <p className="font-semibold text-slate-900">
                                            {user.fullName}
                                        </p>

                                        <p className="break-all text-sm text-slate-500">
                                            {user.email}
                                        </p>

                                        <span className="mt-2 inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
                                            {user.role}
                                        </span>

                                    </div>

                                    <Link
                                        to="/dashboard"
                                        onClick={() => setProfileOpen(false)}
                                        className="mt-2 flex items-center gap-3 rounded-lg p-3 text-slate-700 hover:bg-slate-100"
                                    >
                                        <LayoutDashboard size={18} />
                                        Dashboard
                                    </Link>

                                    <Link
                                        to="/profile"
                                        onClick={() => setProfileOpen(false)}
                                        className="flex items-center gap-3 rounded-lg p-3 text-slate-700 hover:bg-slate-100"
                                    >
                                        <User size={18} />
                                        My Profile
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="flex w-full cursor-pointer items-center gap-3 rounded-lg p-3 text-red-600 hover:bg-red-50"
                                    >
                                        <LogOut size={18} />
                                        Sign Out
                                    </button>

                                </div>

                            )}

                        </div>

                    )}

                </div>

                {/* Mobile Menu Button */}

                <button
                    type="button"
                    aria-label="Toggle navigation"
                    aria-expanded={isOpen}
                    onClick={() => setIsOpen(!isOpen)}
                    className="lg:hidden"
                >

                    {isOpen
                        ? <X size={28} />
                        : <Menu size={28} />
                    }

                </button>

            </nav>

            {/* Mobile Menu */}

            {isOpen && (

                <div className="flex flex-col gap-4 border-t border-slate-200 bg-white p-6 lg:hidden">

                    {links.map((link) => (

                        <NavLink
                            key={link.path}
                            to={link.path}
                            onClick={() => setIsOpen(false)}
                            className="font-medium text-slate-700"
                        >
                            <NavLabel link={link} unread={unread} />
                        </NavLink>

                    ))}

                    {!loading && !user && (
                        <>
                            <Link
                                to="/login"
                                onClick={() => setIsOpen(false)}
                            >
                                Login
                            </Link>

                            <Link
                                to="/signup"
                                onClick={() => setIsOpen(false)}
                                className="rounded-xl bg-emerald-600 p-3 text-center text-white"
                            >
                                Sign Up
                            </Link>
                        </>
                    )}

                    {!loading && user && (
                        <>
                            <Link
                                to="/profile"
                                onClick={() => setIsOpen(false)}
                            >
                                My Profile
                            </Link>

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="flex items-center gap-2 text-red-600"
                            >
                                <LogOut size={20} />
                                Sign Out
                            </button>
                        </>
                    )}

                </div>

            )}

            {error && (
                <p role="alert" className="p-3 text-center text-sm text-red-600">
                    {error}
                </p>
            )}

        </header>
    );
}
