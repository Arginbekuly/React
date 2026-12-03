import { useState } from "react";
import { Link } from "react-router-dom";
import { ResourcePicker } from "../components/ResourcePicker.jsx";
import { ErrorNotice, Field, Page, Pagination, Results, button, field, panel, secondary, textLink } from "../components/clinic.jsx";
import { useApi } from "../hooks/useApi.js";
import { useMutation } from "../hooks/useMutation.js";
import { clinicApi } from "../services/clinicApi.js";
import { listPath } from "../services/clinic.js";

function VetEditor({ vet, cancel, saved }) {
    const [account, setAccount] = useState(null);
    const action = useMutation();
    function submit(event) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const data = { specialty: form.get("specialty"), bio: form.get("bio"), active: form.has("active") };
        if (!vet && !account) return;
        action.run(() => clinicApi.saveVeterinarian(vet?.id, vet ? data : { ...data, userId: account.id }), saved);
    }

    return <form className={panel + " space-y-4"} onSubmit={submit}>
        <h2 className="text-lg font-semibold">{vet ? "Edit " + vet.user.fullName : "Add a veterinarian profile"}</h2>
        <ErrorNotice message={action.error} />
        {!vet && <>
            <p className="text-sm text-slate-600">Choose an enabled user with the VET role. You can assign the role in <Link className={textLink} to="/admin/users">User management</Link>.</p>
            <ResourcePicker title="Vet account" path="/admin/users" params={{ availableVet: "true" }}
                selected={account} onChange={setAccount} getLabel={user => user.fullName + " · " + user.email} />
        </>}
        <Field label="Specialty"><input className={field} name="specialty" required minLength={2} maxLength={100} defaultValue={vet?.specialty} /></Field>
        <Field label="Biography"><textarea className={field} name="bio" rows={4} required minLength={5} maxLength={2000} defaultValue={vet?.bio} /></Field>
        <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={vet?.active ?? true} /> Listed publicly</label>
        <div className="flex flex-wrap gap-2">
            <button className={button} disabled={action.pending}>{action.pending ? "Saving…" : "Save profile"}</button>
            <button type="button" className={secondary} onClick={cancel} disabled={action.pending}>Cancel</button>
        </div>
    </form>;
}

export default function AdminVeterinarians() {
    const [editor, setEditor] = useState(null);
    const [success, setSuccess] = useState("");
    const [page, setPage] = useState(1);
    const result = useApi(listPath("/admin/veterinarians", { page }));
    const action = useMutation();

    return <Page title="Veterinarian management" action={!editor
        && <button className={button} onClick={() => setEditor({})}>Add veterinarian</button>}>
        {editor && <VetEditor key={editor.vet?.id ?? "new"} vet={editor.vet} cancel={() => setEditor(null)}
            saved={() => { setEditor(null); setSuccess("Veterinarian profile saved."); result.reload(); }} />}
        {success && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-emerald-900">{success}</p>}
        <ErrorNotice message={action.error} />
        <Results result={result} empty="No veterinarian profiles yet.">
            {data => <ul className="space-y-3">{data.items.map(vet => <li className={panel + " space-y-3"} key={vet.id}>
                <div>
                    <h2 className="text-lg font-semibold">{vet.user.fullName}</h2>
                    <p className="text-sm text-slate-600">{vet.specialty} · {vet.active ? "Listed publicly" : "Inactive"}</p>
                </div>
                <p className="whitespace-pre-wrap break-words">{vet.bio}</p>
                <div className="flex flex-wrap gap-2">
                    <button className={secondary} onClick={() => setEditor({ vet })}>Edit profile</button>
                    {vet.active && <button className={secondary} disabled={action.pending} onClick={() => {
                        if (window.confirm("Remove this veterinarian from the public directory?")) {
                            setSuccess("");
                            action.run(() => clinicApi.deactivateVeterinarian(vet.id), () => {
                                setSuccess("Veterinarian profile deactivated.");
                                result.reload();
                            });
                        }
                    }}>Deactivate</button>}
                </div>
            </li>)}</ul>}
        </Results>
        <Pagination data={result.data} setPage={setPage} />
    </Page>;
}
