import { useState } from "react";
import { Link } from "react-router-dom";
import { Field, Page, Pagination, Results, field, panel, textLink } from "../components/clinic.jsx";
import { useApi } from "../hooks/useApi.js";
import { useDebouncedValue } from "../hooks/useDebouncedValue.js";
import { readVeterinarians } from "../services/clinicApi.js";
import { listPath } from "../services/clinic.js";

export default function Veterinarians() {
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const q = useDebouncedValue(search);
    const result = useApi(listPath("/veterinarians", { q, page }), readVeterinarians);
    return <Page title="Veterinarians" description="Find a veterinarian by name or specialty.">
        <div className="max-w-md"><Field label="Search veterinarians">
            <input className={field} type="search" value={search} maxLength={100} onChange={event => {
                setSearch(event.target.value);
                setPage(1);
            }} />
        </Field></div>
        <Results result={result} empty="No veterinarians match your search.">
            {data => <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{data.items.map(vet => <li key={vet.id} className={panel}>
                <h2 className="text-xl"><Link className={textLink} to={"/veterinarians/" + vet.id}>{vet.user.fullName}</Link></h2>
                <p className="mt-2 text-sm font-semibold text-slate-700">{vet.specialty}</p>
                <p className="mt-2 line-clamp-3 break-words text-slate-600">{vet.bio}</p>
            </li>)}</ul>}
        </Results>
        <Pagination data={result.data} setPage={setPage} />
    </Page>;
}
