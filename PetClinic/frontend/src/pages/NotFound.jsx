import { Link } from "react-router-dom";
import { Page, button } from "../components/clinic.jsx";

export default function NotFound() {
    return <Page title="404 — Page not found" description="This address does not match a PetClinic page.">
        <Link to="/" className={button}>Return home</Link>
    </Page>;
}
