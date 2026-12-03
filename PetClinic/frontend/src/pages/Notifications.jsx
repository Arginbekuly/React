import { Link } from "react-router-dom";
import { ErrorNotice, Page, Results, panel, secondary, textLink } from "../components/clinic.jsx";
import { useReminders } from "../context/RemindersContext.jsx";
import { dateLabel, label, listPath, timeLabel } from "../services/clinic.js";

const itemClass = panel + " flex flex-wrap items-start justify-between gap-3";

function ReadControl({ item, category, markRead, pending }) {
    return item.read ? <span className="text-sm text-slate-600">Read</span>
        : <button className={secondary} disabled={pending} onClick={() => markRead(item.id, category)}>Mark as read</button>;
}

export default function Notifications() {
    const { result, markRead, pending, error } = useReminders();
    return <Page title="Notifications" description="Check appointment updates and vaccination reminders.">
        <ErrorNotice message={error} />
        <Results result={result}>{data => <>
            <p className="text-sm text-slate-600" role="status">{data.unread} unread</p>
            <section className="space-y-3">
                <h2 className="text-xl font-bold">Appointment updates</h2>
                {data.appointments?.length ? <ul className="space-y-3">{data.appointments.map(item => <li key={item.id} className={itemClass}>
                    <div>
                        <p className="text-sm text-slate-600">{timeLabel(item.createdAt)}</p>
                        <h3 className="mt-1 text-lg font-semibold">Appointment {label(item.status).toLowerCase()}</h3>
                        <p className="mb-2 text-sm text-slate-700">{item.petName} · {item.veterinarian} · {timeLabel(item.startsAt)}</p>
                        <Link className={textLink} to={listPath("/appointments", { appointment: item.appointmentId })}>Open appointment</Link>
                    </div>
                    <ReadControl item={item} category="appointments" markRead={markRead} pending={pending} />
                </li>)}</ul> : <p className={panel}>No appointment updates yet.</p>}
            </section>
            <section className="space-y-3">
                <h2 className="text-xl font-bold">Vaccination reminders</h2>
                {data.items.length ? <ul className="space-y-3">{data.items.map(item => <li key={item.id} className={itemClass}>
                    <div>
                        <p className={item.state === "OVERDUE" ? "text-sm font-semibold text-red-700" : "text-sm font-semibold text-emerald-800"}>
                            {item.state === "OVERDUE" ? "Overdue" : "Upcoming"} · {dateLabel(item.dueOn)}
                        </p>
                        <h3 className="mt-1 text-lg font-semibold">{item.vaccine}</h3>
                        <Link className={textLink} to={"/pets/" + item.petId + "#vaccinations"}>{item.petName}</Link>
                    </div>
                    <ReadControl item={item} category="items" markRead={markRead} pending={pending} />
                </li>)}</ul> : <p className={panel}>No doses are due in the next 30 days.</p>}
            </section>
        </>}</Results>
    </Page>;
}
