import { Field, Results, field } from "./clinic.jsx";

const time = new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" });
const slotClass = {
    AVAILABLE: "cursor-pointer border-emerald-300 bg-emerald-50 text-emerald-950 hover:border-emerald-700",
    BOOKED: "border-amber-200 bg-amber-50 text-amber-900",
    PAST: "border-slate-200 bg-slate-100 text-slate-500"
};
const stateLabel = { AVAILABLE: "Available", BOOKED: "Booked", PAST: "Past" };

export function AppointmentSlots({ day, minDay, setDay, result, selected, selectSlot, ready }) {
    return <div className="space-y-3 sm:col-span-2">
        <div className="max-w-xs">
            <Field label="Appointment date">
                <input type="date" className={field} min={minDay} value={day} onChange={event => setDay(event.target.value)} required />
            </Field>
        </div>
        {ready ? <Results result={result}>
            {({ slots }) => <fieldset className="space-y-2">
                <legend className="font-semibold text-slate-800">Choose a 30-minute time slot</legend>
                <p className="text-sm text-slate-600">Times are shown in your local time zone.</p>
                {slots.every(slot => slot.state !== "AVAILABLE") && <p role="status" className="text-sm text-amber-800">No open slots on this date. Choose a different date.</p>}
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8">
                    {slots.map(slot => {
                        const label = time.format(new Date(slot.startsAt));
                        return <label key={slot.startsAt} className={"relative rounded-lg border px-2 py-2 text-center text-sm focus-within:outline-2 focus-within:outline-emerald-700 " +
                            (selected === slot.startsAt ? "border-emerald-700 bg-emerald-700 text-white" : slotClass[slot.state])}>
                            <input type="radio" name="startsAt" value={slot.startsAt} className="sr-only" disabled={slot.state !== "AVAILABLE"}
                                checked={selected === slot.startsAt} onChange={() => selectSlot(slot.startsAt)}
                                aria-label={label + " – " + stateLabel[slot.state]} />
                            <span className="block font-semibold">{label}</span>
                            <span className="block text-xs">{selected === slot.startsAt ? "Selected" : stateLabel[slot.state]}</span>
                        </label>;
                    })}
                </div>
            </fieldset>}
        </Results> : <p className="text-sm text-slate-600">Choose a pet, veterinarian and date to see available times.</p>}
    </div>;
}
