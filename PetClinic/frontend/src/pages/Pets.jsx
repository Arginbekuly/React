import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { pageSizes, petSorts, usePetList } from "../hooks/usePetList.js";
import { Page, Field, Pagination, Results, button, secondary, field, panel, textLink } from "../components/clinic.jsx";
import { ageLabel, genders, label, species } from "../services/clinic.js";

export default function Pets({ medical = false }) {
    const { user } = useAuth();
    const { filters, sorting, pageSize, result, setFilter, setSort, setPageSize, setPage, reset } = usePetList();
    const title = medical ? "Medical records" : { OWNER: "My pets", VET: "My patients", ADMIN: "Pets" }[user.role];

    function change(event) {
        const { name, value } = event.target;
        setFilter(name, value, event.target.tagName === "INPUT");
    }

    return <Page title={title} description={medical ? "Choose a patient to view their medical history." : undefined}
        action={user.role === "OWNER" && <Link className={button} to="/pets/new">Add pet</Link>}>
        <div className={panel + " grid gap-4 sm:grid-cols-2 lg:grid-cols-4"}>
            <Field label="Search by name or breed"><input className={field} type="search" name="q" value={filters.q} onChange={change} maxLength={100} /></Field>
            <Field label="Species"><select className={field} name="species" value={filters.species} onChange={change}>
                <option value="">All species</option>{species.map(item => <option key={item} value={item}>{label(item)}</option>)}
            </select></Field>
            <Field label="Breed"><input className={field} name="breed" value={filters.breed} onChange={change} maxLength={80} /></Field>
            <Field label="Gender"><select className={field} name="gender" value={filters.gender} onChange={change}>
                <option value="">All genders</option>{genders.map(item => <option key={item} value={item}>{label(item)}</option>)}
            </select></Field>
            {[
                ["ageMin", "Minimum age (years)", 150, 1], ["ageMax", "Maximum age (years)", 150, 1],
                ["weightMin", "Minimum weight (kg)", 2000, 0.001], ["weightMax", "Maximum weight (kg)", 2000, 0.001]
            ].map(([name, title, max, step]) => <Field key={name} label={title}>
                <input type="number" className={field} min="0" max={max} step={step} name={name} value={filters[name]} onChange={change} />
            </Field>)}
            <Field label="Sort by"><select className={field} value={sorting} onChange={event => setSort(event.target.value)}>
                {Object.entries(petSorts).map(([value, title]) => <option key={value} value={value}>{title}</option>)}
            </select></Field>
            <Field label="Pets per page"><select className={field} value={pageSize} onChange={event => setPageSize(event.target.value)}>
                {pageSizes.map(size => <option key={size} value={size}>{size}</option>)}
            </select></Field>
            <button className={secondary + " self-end"} onClick={reset}>Reset filters</button>
        </div>
        <Results result={result} empty="No pets match the current filters.">
            {data => <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.items.map(pet => <li key={pet.id} className={panel}>
                    <h2 className="text-xl"><Link className={textLink} to={"/pets/" + pet.id + (medical ? "#medical-records" : "")}>{pet.name}</Link></h2>
                    <p className="mt-2 text-sm text-slate-600">{label(pet.species)} · {pet.breed}</p>
                    <p className="mt-1 text-sm text-slate-600">{label(pet.gender)} · {ageLabel(pet.birthDate)} · {pet.weightKg} kg</p>
                </li>)}
            </ul>}
        </Results>
        <Pagination data={result.data} setPage={setPage} />
    </Page>;
}
