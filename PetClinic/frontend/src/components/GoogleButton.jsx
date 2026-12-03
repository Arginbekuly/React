
import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function GoogleButton() {

    const { googleLogin } = useAuth();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSuccess = async (credentialResponse) => {

        setError("");

        if (!credentialResponse.credential) {
            setError("Google authentication failed.");
            return;
        }

        setLoading(true);

        try {

            await googleLogin(credentialResponse.credential);

            navigate("/dashboard", {
                replace: true
            });

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to sign in with Google."
            );

            console.error("Google Login Error:", error);

        } finally {

            setLoading(false);

        }
    };

    return (
        <div className="flex w-full flex-col items-center gap-3">

            {error && (
                <p className="text-sm text-red-600" role="alert">
                    {error}
                </p>
            )}

            {loading ? (

                <p className="text-sm text-emerald-600">
                    Signing in with Google...
                </p>

            ) : (

                <GoogleLogin
                    onSuccess={handleSuccess}
                    onError={() =>
                        setError("Google authentication failed.")
                    }
                    theme="outline"
                    size="large"
                    shape="rectangular"
                    text="continue_with"
                    logo_alignment="left"
                />

            )}

        </div>
    );
}
