import { Link, useNavigate, useParams } from "react-router-dom";
import { ErrorNotice, Field, Page, Results, button, field, panel, secondary } from "../components/clinic.jsx";
import { useApi } from "../hooks/useApi.js";
import { useMutation } from "../hooks/useMutation.js";
import { clinicApi } from "../services/clinicApi.js";
import { genders, species, label } from "../services/clinic.js";

function Editor({ pet }) {
    const action = useMutation();
    const navigate = useNavigate();

    function submit(event) {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.currentTarget));
        data.weightKg = Number(data.weightKg);
        action.run(
            () => clinicApi.savePet(pet?.id, data),
            saved => navigate("/pets/" + saved.id)
        );
    }

    const today = new Date().toISOString().slice(0, 10);
    return <form onSubmit={submit} className={panel + " max-w-3xl space-y-5"}>
        <ErrorNotice message={action.error} />
        <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name"><input className={field} name="name" required maxLength={80} defaultValue={pet?.name} /></Field>
            <Field label="Species"><select className={field} name="species" required defaultValue={pet?.species ?? ""}>
                <option value="" disabled>Select a species</option>
                {species.map(value => <option key={value} value={value}>{label(value)}</option>)}
            </select></Field>
            <Field label="Breed"><input className={field} name="breed" required maxLength={80} defaultValue={pet?.breed} /></Field>
            <Field label="Gender"><select className={field} name="gender" defaultValue={pet?.gender ?? "UNKNOWN"}>
                {genders.map(value => <option key={value} value={value}>{label(value)}</option>)}
            </select></Field>
            <Field label="Date of birth"><input className={field} name="birthDate" type="date" required max={today} defaultValue={pet?.birthDate.slice(0, 10)} /></Field>
            <Field label="Weight (kg)"><input className={field} name="weightKg" type="number" min="0.001" max="2000" step="0.001" required defaultValue={pet?.weightKg} /></Field>
        </div>
        <Field label="Notes"><textarea className={field} name="notes" rows={3} maxLength={2000} defaultValue={pet?.notes ?? ""} /></Field>
        <div className="flex flex-wrap gap-2">
            <button className={button} disabled={action.pending}>{action.pending ? "Saving…" : "Save pet"}</button>
            <Link className={secondary} to={pet ? "/pets/" + pet.id : "/pets"}>Cancel</Link>
        </div>
    </form>;
}

export default function PetForm() {
    const { id } = useParams();
    const result = useApi(id ? "/pets/" + id : null);
    return <Page title={id ? "Edit pet" : "Add pet"}>
        {id ? <Results result={result}>{pet => <Editor key={pet.id} pet={pet} />}</Results> : <Editor />}
    </Page>;
}
