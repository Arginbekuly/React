import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, ClipboardList, Syringe } from "lucide-react";
import { Pagination, Results, panel, textLink } from "./clinic.jsx";
import { useApi } from "../hooks/useApi.js";
import { dateLabel, label, listPath, timeLabel } from "../services/clinic.js";

const eventStyles = {
    APPOINTMENT: { name: "Appointment", Icon: CalendarDays, color: "bg-sky-100 text-sky-800" },
    MEDICAL_RECORD: { name: "Medical record", Icon: ClipboardList, color: "bg-emerald-100 text-emerald-800" },
    VACCINATION: { name: "Vaccination", Icon: Syringe, color: "bg-violet-100 text-violet-800" }
};

function TimelineEvent({ event }) {
    const { name, Icon, color } = eventStyles[event.kind];
    const isAppointment = event.kind === "APPOINTMENT";
    return <li className="relative flex items-start gap-3 sm:gap-4">
        <div className={"z-10 grid size-10 shrink-0 place-items-center rounded-full " + color}>
            <Icon size={18} aria-hidden="true" />
        </div>
        <article className={panel + " min-w-0 flex-1 space-y-2"}>
            <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-sm text-slate-600">
                <span className="font-medium">{name} · {event.veterinarian}</span>
                <time dateTime={event.occurredAt}>{isAppointment ? timeLabel(event.occurredAt) : dateLabel(event.occurredAt)}</time>
            </div>
            <h3 className="break-words font-semibold">{event.title}</h3>
            {event.details && <p className="whitespace-pre-wrap break-words text-sm text-slate-700">{event.details}</p>}
            {event.nextDueOn && <p className="text-sm text-emerald-800">Next dose due {dateLabel(event.nextDueOn)}</p>}
            {isAppointment && <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">{label(event.status)}</span>
                <Link to={listPath("/appointments", { appointment: event.id })} className={textLink}>View appointment</Link>
            </div>}
        </article>
    </li>;
}

export function CareTimeline({ petId }) {
    const [page, setPage] = useState(1);
    const result = useApi(listPath("/pets/" + petId + "/timeline", { page, limit: 8 }));
    return <section id="care-timeline" className="scroll-mt-24 space-y-3">
        <div>
            <h2 className="text-2xl font-bold text-slate-900">Care Timeline</h2>
            <p className="text-sm text-slate-600">Appointments, medical records and vaccinations by date.</p>
        </div>
        <Results result={result} empty="No care events have been recorded for this pet.">
            {data => <ol className="relative space-y-3 before:absolute before:bottom-0 before:left-5 before:top-5 before:w-px before:bg-slate-200">
                {data.items.map(event => <TimelineEvent key={event.kind + "-" + event.id} event={event} />)}
            </ol>}
        </Results>
        <Pagination data={result.data} setPage={setPage} />
    </section>;
}
