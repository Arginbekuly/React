import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ErrorNotice, Page, Results, panel, secondary, textLink } from "../components/clinic.jsx";
import { PetCare } from "../components/PetCare.jsx";
import { CareTimeline } from "../components/CareTimeline.jsx";
import { useApi } from "../hooks/useApi.js";
import { useAuth } from "../hooks/useAuth.js";
import { useMutation } from "../hooks/useMutation.js";
import { clinicApi } from "../services/clinicApi.js";
import { ageLabel, dateLabel, label } from "../services/clinic.js";

export default function PetDetails() {
    const { id } = useParams();
    const { user } = useAuth();
    const { hash } = useLocation();
    const navigate = useNavigate();
    const result = useApi("/pets/" + id);
    const action = useMutation();
    const [timelineRevision, setTimelineRevision] = useState(0);
    const refreshTimeline = () => setTimelineRevision(value => value + 1);
    const loadedId = result.data?.id;
    useEffect(() => {
        if (loadedId && hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    }, [hash, loadedId]);

    return <Page title={result.data?.name ?? "Pet details"}
        action={<div className="flex flex-wrap gap-2">
            <Link className={secondary} to="/pets">Back to pets</Link>
            {result.data && <Link className={secondary} to={"/pets/" + id + "/passport"}>View Pet Passport</Link>}
        </div>}>
        <Results result={result}>{pet => <>
            <section className={panel + " space-y-3"}>
                <h2 className="text-xl font-bold">Pet profile</h2>
                <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {[
                        ["Species", label(pet.species)], ["Breed", pet.breed], ["Gender", label(pet.gender)],
                        ["Born", dateLabel(pet.birthDate)], ["Age", ageLabel(pet.birthDate)], ["Weight", pet.weightKg + " kg"]
                    ].map(([name, value]) => <div key={name}>
                        <dt className="text-sm text-slate-600">{name}</dt><dd className="font-semibold">{value}</dd>
                    </div>)}
                </dl>
                {pet.notes && <p className="whitespace-pre-wrap break-words">{pet.notes}</p>}
                {user.role === "OWNER" && <div className="space-y-3">
                    <ErrorNotice message={action.error} />
                    <div className="flex flex-wrap items-center gap-4">
                        <Link className={secondary} to={"/pets/" + pet.id + "/edit"}>Edit pet</Link>
                        <Link className={textLink} to={"/appointments?pet=" + pet.id}>Book appointment</Link>
                        <button className={secondary + " text-red-700"} disabled={action.pending} onClick={() => {
                            if (window.confirm("Remove " + pet.name + " from your active pets?")) {
                                action.run(() => clinicApi.removePet(pet.id), () => navigate("/pets"));
                            }
                        }}>Remove pet</button>
                    </div>
                </div>}
            </section>
            <CareTimeline key={pet.id + "-" + timelineRevision} petId={pet.id} />
            <PetCare key={pet.id + "-records"} petId={pet.id} user={user} onSaved={refreshTimeline} />
            <PetCare key={pet.id + "-vaccines"} petId={pet.id} user={user} vaccination onSaved={refreshTimeline} />
        </>}</Results>
    </Page>;
}
