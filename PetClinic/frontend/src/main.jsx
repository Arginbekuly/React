import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "@fontsource-variable/inter";
import "./index.css";
import {AuthProvider} from "./context/AuthContext.jsx";
import {GoogleOAuthProvider} from "@react-oauth/google";

if (import.meta.env.PROD && "serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register(import.meta.env.BASE_URL + "sw.js", { updateViaCache: "none" })
            .catch(error => console.warn("Offline setup failed.", error));
    });
}
createRoot(document.getElementById("root")).render(
    <StrictMode>
        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
            <AuthProvider>
                <App />
            </AuthProvider>
        </GoogleOAuthProvider>
    </StrictMode>
);
