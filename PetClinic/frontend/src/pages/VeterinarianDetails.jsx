import { Link, useParams } from "react-router-dom";
import { Page, Results, button, panel, secondary } from "../components/clinic.jsx";
import { useApi } from "../hooks/useApi.js";
import { useAuth } from "../hooks/useAuth.js";
import { readVeterinarians } from "../services/clinicApi.js";

export default function VeterinarianDetails() {
    const { id } = useParams();
    const result = useApi("/veterinarians/" + id, readVeterinarians);
    const { user, loading } = useAuth();
    return <Page title={result.data?.user.fullName ?? "Veterinarian"}
        action={<Link to="/veterinarians" className={secondary}>Back to veterinarians</Link>}>
        <Results result={result}>{vet => <section className={panel + " max-w-3xl space-y-4"}>
            <h2 className="text-xl font-semibold">{vet.specialty}</h2>
            <p className="whitespace-pre-wrap break-words">{vet.bio}</p>
            {user?.role === "OWNER" && <Link className={button} to={"/appointments?vet=" + vet.id}>Book appointment</Link>}
            {!user && !loading && <Link className={button} to="/login">Sign in to book</Link>}
        </section>}</Results>
    </Page>;
}
