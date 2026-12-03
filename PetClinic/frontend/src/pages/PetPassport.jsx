import { Link, useParams } from "react-router-dom";
import { PawPrint, Printer } from "lucide-react";
import { Page, Results, button, secondary } from "../components/clinic.jsx";
import { useApi } from "../hooks/useApi.js";
import { ageLabel, dateLabel, label } from "../services/clinic.js";

function PassportDocument({ pet, vaccinations, nextDoses }) {
    const profile = [
        ["Species", label(pet.species)], ["Breed", pet.breed], ["Gender", label(pet.gender)],
        ["Date of birth", dateLabel(pet.birthDate)], ["Age", ageLabel(pet.birthDate)], ["Weight", pet.weightKg + " kg"]
    ];
    return <article className="pet-passport mx-auto max-w-3xl space-y-6 rounded-2xl border border-emerald-200 bg-white p-5 sm:p-8">
        <header className="flex flex-wrap items-center gap-4 border-b border-emerald-200 pb-5">
            <PawPrint aria-hidden="true" className="text-emerald-700" size={34} />
            <div>
                <p className="font-semibold text-emerald-800">PetClinic · Pet Passport</p>
                <h2 className="text-3xl font-bold">{pet.name}</h2>
            </div>
        </header>
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {profile.map(([key, value]) => <div key={key}>
                <dt className="text-sm text-slate-600">{key}</dt>
                <dd className="break-words font-semibold">{value}</dd>
            </div>)}
        </dl>
        <section className="space-y-2">
            <h3 className="text-lg font-semibold">Next doses</h3>
            {nextDoses.length ? <ul className="divide-y divide-slate-200">
                {nextDoses.map(({ vaccine, nextDueOn }) => <li key={vaccine} className="flex flex-wrap justify-between gap-x-4 py-2">
                    <span>{vaccine}</span><time dateTime={nextDueOn.slice(0, 10)}>{dateLabel(nextDueOn)}</time>
                </li>)}
            </ul> : <p className="text-sm text-slate-600">No next doses scheduled.</p>}
        </section>
        <section className="space-y-2">
            <h3 className="text-lg font-semibold">Vaccination history</h3>
            {vaccinations.length ? <table className="w-full table-fixed text-left text-xs sm:text-sm">
                <thead><tr className="border-b border-slate-300">
                    <th scope="col" className="py-2 pr-2">Vaccine</th>
                    <th scope="col" className="py-2 pr-2">Administered</th>
                    <th scope="col" className="py-2">Veterinarian</th>
                </tr></thead>
                <tbody>{vaccinations.map(dose => <tr key={dose.id} className="border-b border-slate-200">
                    <td className="break-words py-2 pr-2">{dose.vaccine}</td>
                    <td className="py-2 pr-2">{dateLabel(dose.administeredOn)}</td>
                    <td className="break-words py-2">{dose.veterinarian}</td>
                </tr>)}</tbody>
            </table> : <p className="text-sm text-slate-600">No vaccinations recorded.</p>}
        </section>
        <p className="border-t border-slate-200 pt-3 text-xs text-slate-600">PetClinic record summary · {dateLabel(new Date())}</p>
    </article>;
}

export default function PetPassport() {
    const { id } = useParams();
    const result = useApi("/pets/" + id + "/passport");
    return <Page title="Pet passport" action={<div className="flex flex-wrap gap-2">
        <Link className={secondary} to={"/pets/" + id}>Back to pet</Link>
        <button className={button + " gap-2"} disabled={!result.data} onClick={() => window.print()}>
            <Printer size={18} aria-hidden="true" /> Print Pet Passport
        </button>
    </div>}>
        <Results result={result}>{data => <PassportDocument {...data} />}</Results>
    </Page>;
}
