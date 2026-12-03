import { Link } from "react-router-dom";
import { Page, button, panel, secondary } from "../components/clinic.jsx";

export default function About() {
    return <Page title="About PetClinic" description="A single place to coordinate care for your pets.">
        <section className={panel + " max-w-3xl space-y-4"}>
            <h2 className="text-xl font-semibold">How PetClinic works</h2>
            <p>Pet owners create pet profiles, request appointments, and review medical history and vaccination reminders.</p>
            <p>Veterinarians manage their appointments and keep clinical records for their patients. Clinic administrators maintain staff profiles and user access.</p>
            <div className="flex flex-wrap gap-2">
                <Link to="/veterinarians" className={button}>Find a veterinarian</Link>
                <Link to="/signup" className={secondary}>Create an account</Link>
            </div>
        </section>
    </Page>;
}
