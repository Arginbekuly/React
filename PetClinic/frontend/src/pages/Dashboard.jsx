import { Link, useNavigate } from "react-router-dom";
import {
    Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";
import { ErrorNotice, Page, Results, panel, secondary, textLink } from "../components/clinic.jsx";
import { useApi } from "../hooks/useApi.js";
import { useAuth } from "../hooks/useAuth.js";
import { useMutation } from "../hooks/useMutation.js";
import { label, listPath, statuses } from "../services/clinic.js";

const links = {
    OWNER: [["My pets", "/pets"], ["Book a vet", "/veterinarians"], ["Notifications", "/notifications"]],
    VET: [["My patients", "/pets"], ["Appointments", "/appointments"], ["Medical records", "/medical-records"]],
    ADMIN: [["Manage users", "/admin/users"], ["Manage veterinarians", "/admin/veterinarians"], ["Appointments", "/appointments"]]
};

function AppointmentCharts({ monthly, byStatus }) {
    const navigate = useNavigate();
    const statusPath = status => listPath("/appointments", { status });
    return <div className="grid gap-4 lg:grid-cols-2">
        <section className={panel + " min-w-0 space-y-3"} aria-label="Appointments per month">
            <h2 className="text-xl font-semibold">Appointments per month</h2>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={monthly}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis allowDecimals={false} width={34} />
                        <Tooltip />
                        <Line name="Appointments" type="monotone" dataKey="count" stroke="#047857" strokeWidth={3} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </section>
        <section className={panel + " min-w-0 space-y-3"} aria-label="Appointments by status">
            <h2 className="text-xl font-semibold">Appointments by status</h2>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={byStatus.map(item => ({ ...item, statusLabel: label(item.status) }))} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" allowDecimals={false} />
                        <YAxis type="category" dataKey="statusLabel" width={91} />
                        <Tooltip />
                        <Bar name="Appointments" dataKey="count" fill="#059669" radius={[0, 5, 5, 0]}
                            cursor="pointer" onClick={entry => {
                                const status = entry.payload?.status;
                                if (statuses.includes(status)) navigate(statusPath(status));
                            }} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
            <nav aria-label="Filter appointments by status" className="flex flex-wrap gap-2">
                {byStatus.map(({ status, count }) => <Link className="rounded-full border border-emerald-200 px-2.5 py-1 text-sm text-emerald-900 hover:bg-emerald-50"
                    key={status} to={statusPath(status)}>{label(status)} ({count})</Link>)}
            </nav>
        </section>
    </div>;
}

export default function Dashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const result = useApi("/dashboard");
    const action = useMutation();
    return <Page title="Dashboard" description={"Welcome back, " + user.fullName + "!"}>
        <nav aria-label="Dashboard shortcuts" className="flex flex-wrap gap-2">
            {links[user.role].map(([title, path]) => <Link className={secondary} key={path} to={path}>{title}</Link>)}
        </nav>
        <Results result={result}>{data => <>
            <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {data.statistics.map(stat => <div key={stat.label} className={panel + " flex flex-col"}>
                    <dt className="text-sm font-semibold text-slate-600">{stat.label}</dt>
                    <dd className="mt-2 text-3xl font-bold text-emerald-800">{stat.value.toLocaleString("en")}</dd>
                </div>)}
            </dl>
            <AppointmentCharts monthly={data.monthly} byStatus={data.byStatus} />
        </>}</Results>
        <section className={panel + " space-y-3"}>
            <h2 className="text-xl font-semibold">Your account</h2>
            <p>{user.fullName} · {label(user.role)}</p>
            <p className="break-all text-sm text-slate-600">{user.email}</p>
            <ErrorNotice message={action.error} />
            <div className="flex flex-wrap items-center gap-4">
                <Link className={textLink} to="/profile">My profile</Link>
                <button className={secondary} disabled={action.pending} onClick={() =>
                    action.run(async () => { await logout(); return {}; }, () => navigate("/login", { replace: true }))
                }>Sign out</button>
            </div>
        </section>
    </Page>;
}
