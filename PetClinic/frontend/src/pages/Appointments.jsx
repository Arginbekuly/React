import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ResourcePicker } from "../components/ResourcePicker.jsx";
import { AppointmentSlots } from "../components/AppointmentSlots.jsx";
import { ErrorNotice, Field, Page, Pagination, Results, button, field, panel, secondary, textLink } from "../components/clinic.jsx";
import { useApi } from "../hooks/useApi.js";
import { useAuth } from "../hooks/useAuth.js";
import { useMutation } from "../hooks/useMutation.js";
import { clinicApi, readVeterinarians } from "../services/clinicApi.js";
import { label, listPath, localDay, localDayRange, statuses, timeLabel } from "../services/clinic.js";

const statusActions = { CONFIRMED: "Confirm", COMPLETED: "Complete", REJECTED: "Reject", CANCELLED: "Cancel appointment" };

function BookingForm({ petId, vetId, close, saved }) {
    const initialPet = useApi(petId ? "/pets/" + petId : null);
    const initialVet = useApi(vetId ? "/veterinarians/" + vetId : null, readVeterinarians);
    const [pet, setPet] = useState();
    const [vet, setVet] = useState();
    const [day, setDay] = useState(localDay);
    const [slot, setSlot] = useState("");
    const chosenPet = pet === undefined ? initialPet.data : pet;
    const chosenVet = vet === undefined ? initialVet.data : vet;
    const action = useMutation();
    const [validation, setValidation] = useState("");
    const range = localDayRange(day);
    const hasAvailability = Boolean(chosenPet && chosenVet && range);
    const availability = useApi(hasAvailability ? listPath("/appointments/availability", {
        petId: chosenPet.id, veterinarianId: chosenVet.id, ...range
    }) : null);
    const canBook = availability.data?.slots.some(item => item.startsAt === slot && item.state === "AVAILABLE");

    function submit(event) {
        event.preventDefault();
        setValidation("");
        const form = new FormData(event.currentTarget);
        if (!canBook || new Date(slot) <= new Date()) {
            setValidation("Choose an available time slot.");
            availability.reload();
            return;
        }
        action.run(() => clinicApi.bookAppointment({
            petId: chosenPet.id, veterinarianId: chosenVet.id,
            startsAt: slot, reason: form.get("reason")
        }).catch(error => {
            if (error.response?.status === 409) {
                setSlot("");
                availability.reload();
            }
            throw error;
        }), saved);
    }

    return <form className={panel + " space-y-4"} onSubmit={submit}>
        <h2 className="text-xl font-bold">Book an appointment</h2>
        <ErrorNotice message={action.error || validation} />
        <div className="grid gap-4 sm:grid-cols-2">
            <ResourcePicker title="Pet" path="/pets" selected={chosenPet} onChange={value => { setPet(value); setSlot(""); }} getLabel={item => item.name + " · " + item.breed} />
            <ResourcePicker title="Veterinarian" path="/veterinarians" request={readVeterinarians} selected={chosenVet} onChange={value => { setVet(value); setSlot(""); }} getLabel={item => item.user.fullName} />
            <AppointmentSlots day={day} minDay={localDay()} setDay={value => { setDay(value); setSlot(""); }}
                result={availability} ready={hasAvailability} selected={slot} selectSlot={setSlot} />
            <div className="sm:col-span-2"><Field label="Reason for visit"><input name="reason" className={field} minLength={3} maxLength={500} required /></Field></div>
        </div>
        <p className="text-sm text-slate-600">Appointments use 30-minute slots. Your veterinarian will review the request.</p>
        <div className="flex flex-wrap gap-2">
            <button className={button} disabled={action.pending || !canBook}>{action.pending ? "Booking…" : "Request appointment"}</button>
            <button type="button" className={secondary} onClick={close} disabled={action.pending}>Close</button>
        </div>
    </form>;
}

export default function Appointments() {
    const { user } = useAuth();
    const [params, setParams] = useSearchParams();
    const petId = params.get("pet");
    const vetId = params.get("vet");
    const appointmentId = params.get("appointment");
    const [book, setBook] = useState(false);
    const currentStatus = params.get("status");
    const status = statuses.includes(currentStatus) ? currentStatus : "";
    const requestedPage = Number(params.get("page"));
    const page = Number.isInteger(requestedPage) && requestedPage >= 1 && requestedPage <= 100000 ? requestedPage : 1;
    const result = useApi(listPath("/appointments", { appointmentId, status, page }));
    const action = useMutation();
    const showingForm = user.role === "OWNER" && (book || petId || vetId);

    function updateParams(entries, options) {
        const next = new URLSearchParams(params);
        for (const [key, value] of Object.entries(entries)) {
            if (value) next.set(key, value);
            else next.delete(key);
        }
        if (next.toString() !== params.toString()) setParams(next, options);
    }

    function close() {
        setBook(false);
        updateParams({ pet: null, vet: null }, { replace: true });
    }

    return <Page title="Appointments" action={user.role === "OWNER" && !showingForm
        && <button className={button} onClick={() => setBook(true)}>Book appointment</button>}>
        {showingForm && <BookingForm key={(petId ?? "") + ":" + (vetId ?? "")}
            petId={petId} vetId={vetId} close={close} saved={() => {
                setBook(false);
                updateParams({ pet: null, vet: null, appointment: null, status: null, page: null }, { replace: true });
                result.reload();
            }} />}
        {appointmentId ? <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50 p-4">
            <p className="text-sm text-emerald-900">Viewing one appointment.</p>
            <button className={secondary} onClick={() => updateParams({ appointment: null, page: null })}>Show all appointments</button>
        </div> : <div className="max-w-xs"><Field label="Status"><select className={field} value={status}
            onChange={event => updateParams({ status: event.target.value, page: null })}>
            <option value="">All statuses</option>
            {statuses.map(value => <option value={value} key={value}>{label(value)}</option>)}
        </select></Field></div>}
        <ErrorNotice message={action.error} />
        <Results result={result} empty="No appointments in this view.">
            {data => <ul className="space-y-3">{data.items.map(item => <li key={item.id} className={panel + " space-y-3"}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-semibold">{item.pet.name} · {item.veterinarian.user.fullName}</h2>
                        <p className="text-sm text-slate-600">{timeLabel(item.startsAt)}</p>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-900">{label(item.status)}</span>
                </div>
                <p className="whitespace-pre-wrap break-words">{item.reason}</p>
                {!item.pet.archivedAt && (user.role !== "VET" || ["CONFIRMED", "COMPLETED"].includes(item.status))
                    && <Link className={textLink} to={"/pets/" + item.pet.id}>Pet profile</Link>}
                <div className="flex flex-wrap gap-2">
                    {item.allowedStatuses.map(value => <button className={secondary} disabled={action.pending} key={value}
                        onClick={() => action.run(() => clinicApi.setAppointmentStatus(item.id, value), result.reload)}>
                        {statusActions[value]}
                    </button>)}
                </div>
            </li>)}</ul>}
        </Results>
        <Pagination data={result.data} setPage={value => updateParams({ page: value > 1 ? value : null })} />
    </Page>;
}
