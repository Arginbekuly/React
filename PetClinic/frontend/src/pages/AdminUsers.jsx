import { useState } from "react";
import { ErrorNotice, Field, Page, Pagination, Results, button, field, panel, secondary } from "../components/clinic.jsx";
import { useApi } from "../hooks/useApi.js";
import { useAuth } from "../hooks/useAuth.js";
import { useDebouncedValue } from "../hooks/useDebouncedValue.js";
import { useMutation } from "../hooks/useMutation.js";
import { clinicApi } from "../services/clinicApi.js";
import { label, listPath } from "../services/clinic.js";

const roles = ["OWNER", "VET", "ADMIN"];

function UserEditor({ account, self, close, saved }) {
    const action = useMutation();
    function submit(event) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        action.run(() => clinicApi.updateUser(account.id, {
            fullName: form.get("fullName"), role: self ? account.role : form.get("role"),
            enabled: self || form.has("enabled")
        }), saved);
    }
    return <form className="mt-4 space-y-4" onSubmit={submit}>
        <ErrorNotice message={action.error} />
        <Field label="Full name"><input className={field} name="fullName" required minLength={2} maxLength={100} defaultValue={account.fullName} /></Field>
        <Field label="Role"><select className={field} name="role" defaultValue={account.role} disabled={self}>
            {roles.map(role => <option key={role} value={role}>{label(role)}</option>)}
        </select></Field>
        <label className="flex items-center gap-2"><input type="checkbox" name="enabled" defaultChecked={!account.disabledAt} disabled={self} /> Account enabled</label>
        <div className="flex flex-wrap gap-2">
            <button className={button} disabled={action.pending}>{action.pending ? "Saving…" : "Save changes"}</button>
            <button className={secondary} disabled={action.pending} type="button" onClick={close}>Cancel</button>
        </div>
    </form>;
}

export default function AdminUsers() {
    const { user, updateUser } = useAuth();
    const [search, setSearch] = useState("");
    const [role, setRole] = useState("");
    const [page, setPage] = useState(1);
    const [editing, setEditing] = useState(null);
    const q = useDebouncedValue(search);
    const result = useApi(listPath("/admin/users", { q, role, page }));

    return <Page title="User management" description="Manage account names, roles and access.">
        <div className="grid max-w-2xl gap-3 sm:grid-cols-2">
            <Field label="Search users"><input className={field} type="search" value={search} maxLength={100}
                onChange={event => { setSearch(event.target.value); setPage(1); setEditing(null); }} /></Field>
            <Field label="Role"><select className={field} value={role} onChange={event => {
                setRole(event.target.value); setPage(1); setEditing(null);
            }}>
                <option value="">All roles</option>
                {roles.map(value => <option key={value} value={value}>{label(value)}</option>)}
            </select></Field>
        </div>
        <Results result={result} empty="No users match your search.">
            {data => <ul className="space-y-3">{data.items.map(account => <li key={account.id} className={panel}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h2 className="text-lg font-semibold">{account.fullName}</h2>
                        <p className="break-all text-sm text-slate-600">{account.email}</p>
                        <p className="text-sm text-slate-600">{label(account.role)} · {account.disabledAt ? "Disabled" : "Enabled"}</p>
                    </div>
                    {editing !== account.id && <button className={secondary} onClick={() => setEditing(account.id)}>Edit user</button>}
                </div>
                {editing === account.id && <UserEditor account={account} self={account.id === user.id}
                    close={() => setEditing(null)} saved={saved => {
                        if (saved.id === user.id) updateUser({ ...user, fullName: saved.fullName });
                        setEditing(null);
                        result.reload();
                    }} />}
            </li>)}</ul>}
        </Results>
        <Pagination data={result.data} setPage={value => { setPage(value); setEditing(null); }} />
    </Page>;
}
