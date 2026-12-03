import { useState } from "react";
import { ErrorNotice, Field, Pagination, Results, button, field, panel, secondary } from "./clinic.jsx";
import { useApi } from "../hooks/useApi.js";
import { useMutation } from "../hooks/useMutation.js";
import { clinicApi } from "../services/clinicApi.js";
import { dateLabel, listPath } from "../services/clinic.js";

function CareEditor({ path, vaccination, record, close, saved }) {
    const action = useMutation();
    const today = new Date().toISOString().slice(0, 10);

    function submit(event) {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.currentTarget));
        if (vaccination) data.nextDueOn ||= null;
        else data.notes ||= null;
        action.run(
            () => clinicApi.saveCareRecord(path, record?.id, data),
            saved
        );
    }

    return <form onSubmit={submit} className={panel + " space-y-4"}>
        <h3 className="text-lg font-semibold">{record ? "Edit record" : vaccination ? "Add vaccination" : "Add medical record"}</h3>
        <ErrorNotice message={action.error} />
        {vaccination ? <>
            <Field label="Vaccine"><input name="vaccine" className={field} required minLength={2} maxLength={100} /></Field>
            <Field label="Administered on"><input name="administeredOn" className={field} type="date" max={today} required defaultValue={today} /></Field>
            <Field label="Next dose due (optional)"><input name="nextDueOn" className={field} type="date" /></Field>
        </> : <>
            <Field label="Visit date"><input name="visitDate" className={field} type="date" max={today} required defaultValue={record?.visitDate.slice(0, 10) ?? today} /></Field>
            <Field label="Diagnosis"><input name="diagnosis" className={field} required minLength={2} maxLength={300} defaultValue={record?.diagnosis} /></Field>
            <Field label="Treatment"><textarea name="treatment" className={field} required minLength={2} maxLength={1000} defaultValue={record?.treatment} /></Field>
            <Field label="Notes"><textarea name="notes" className={field} maxLength={2000} defaultValue={record?.notes ?? ""} /></Field>
        </>}
        <div className="flex flex-wrap gap-2">
            <button className={button} disabled={action.pending}>{action.pending ? "Saving…" : "Save"}</button>
            <button className={secondary} type="button" onClick={close} disabled={action.pending}>Cancel</button>
        </div>
    </form>;
}

export function PetCare({ petId, user, vaccination = false, onSaved }) {
    const section = vaccination ? "vaccinations" : "medical-records";
    const title = vaccination ? "Vaccinations" : "Medical history";
    const path = "/pets/" + petId + "/" + section;
    const [page, setPage] = useState(1);
    const [editor, setEditor] = useState(null);
    const result = useApi(listPath(path, { page }));
    return <section id={section} className="scroll-mt-24 space-y-3">
        <header className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
            {user.role === "VET" && !editor && <button className={secondary} onClick={() => setEditor({})}>
                {vaccination ? "Add vaccination" : "Add record"}
            </button>}
        </header>
        {editor && <CareEditor path={path} vaccination={vaccination} record={editor.record}
            close={() => setEditor(null)} saved={() => {
                setEditor(null);
                if (editor.record || page === 1) result.reload();
                else setPage(1);
                onSaved?.();
            }} />}
        <Results result={result} empty={vaccination ? "No vaccinations recorded." : "No medical records yet."}>
            {data => <ul className="space-y-3">{data.items.map(item => <li className={panel} key={item.id}>
                <header className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                        <h3 className="font-semibold text-slate-900">{vaccination ? item.vaccine : item.diagnosis}</h3>
                        <p className="text-sm text-slate-600">
                            {dateLabel(vaccination ? item.administeredOn : item.visitDate)} · {item.veterinarian.user.fullName}
                        </p>
                    </div>
                    {!vaccination && user.role === "VET" && item.veterinarian.userId === user.id && !editor
                        && <button className={secondary} onClick={() => setEditor({ record: item })}>Edit</button>}
                </header>
                {vaccination ? <p className="mt-2 text-sm text-slate-700">
                    {item.nextDueOn ? "Next due " + dateLabel(item.nextDueOn) : "No next dose scheduled."}
                </p> : <>
                    <p className="mt-2 whitespace-pre-wrap break-words text-slate-700">{item.treatment}</p>
                    {item.notes && <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-600">{item.notes}</p>}
                </>}
            </li>)}</ul>}
        </Results>
        <Pagination data={result.data} setPage={setPage} />
    </section>;
}
