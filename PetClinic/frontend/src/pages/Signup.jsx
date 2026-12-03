
import { useState } from "react";
import { Link } from "react-router-dom";
import GoogleButton from "../components/GoogleButton";
import {
    PawPrint,
    User,
    Mail,
    Lock,
    Eye,
    EyeOff,
    UserPlus,
    CheckCircle,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function Signup() {

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [error, setError] = useState("");

    const { register } = useAuth();
    const navigate = useNavigate();

    const [isSubmitting, setIsSubmitting] = useState(false);

    const passwordRules = [
        {
            label: "At least 8 characters",
            valid: password.length >= 8,
        },
        {
            label: "At least one number",
            valid: /\d/.test(password),
        },
        {
            label: "At least one special character",
            valid: /[^A-Za-z0-9\s]/.test(password),
        },
    ];


    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");

        if (!fullName.trim() || !email.trim() ||
            !password || !confirmPassword) {

            setError("Please fill in all fields.");
            return;

        }

        if (!passwordRules.every((rule) => rule.valid)) {

            setError("Password does not meet the requirements.");
            return;

        }

        if (password !== confirmPassword) {

            setError("Passwords do not match.");
            return;

        }

        setIsSubmitting(true);

        try {

            await register({
                fullName,
                email,
                password,
                confirmPassword
            });

            navigate("/dashboard", { replace: true });

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to create account. Please try again."
            );

        } finally {

            setIsSubmitting(false);

        }

    };


    return (
        <section className="flex min-h-[80vh] items-center justify-center bg-emerald-50 px-6 py-16">

            <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-lg">

                <div className="mb-8 text-center">

                    <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                        <PawPrint size={30} />
                    </div>

                    <h1 className="text-3xl font-bold text-slate-900">
                        Create an account
                    </h1>

                    <p className="mt-2 text-slate-500">
                        Join PetClinic and take care of your pets
                    </p>

                </div>


                {error && (
                    <div
                        role="alert"
                        className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">{error}
                    </div>
                )}


                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>

                        <label
                            htmlFor="fullName"
                            className="mb-2 block font-medium text-slate-700"
                        >
                            Full name
                        </label>

                        <div className="relative">

                            <User
                                size={20}
                                className="absolute left-4 top-3.5 text-slate-400"
                            />

                            <input
                                id="fullName"
                                type="text"
                                value={fullName}
                                onChange={(event) =>
                                    setFullName(event.target.value)
                                }
                                placeholder="Enter your full name"
                                autoComplete="name"
                                required
                                className="w-full rounded-xl border border-slate-300 py-3 pl-12 pr-4 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                            />

                        </div>

                    </div>


                    <div>

                        <label
                            htmlFor="email"
                            className="mb-2 block font-medium text-slate-700"
                        >
                            Email address
                        </label>

                        <div className="relative">

                            <Mail
                                size={20}
                                className="absolute left-4 top-3.5 text-slate-400"
                            />

                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(event) =>
                                    setEmail(event.target.value)
                                }
                                placeholder="Enter your email"
                                autoComplete="email"
                                required
                                className="w-full rounded-xl border border-slate-300 py-3 pl-12 pr-4 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                            />

                        </div>

                    </div>


                    <div>

                        <label
                            htmlFor="password"
                            className="mb-2 block font-medium text-slate-700"
                        >
                            Password
                        </label>

                        <div className="relative">

                            <Lock
                                size={20}
                                className="absolute left-4 top-3.5 text-slate-400"
                            />

                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(event) =>
                                    setPassword(event.target.value)
                                }
                                placeholder="Create a password"
                                autoComplete="new-password"
                                required
                                className="w-full rounded-xl border border-slate-300 py-3 pl-12 pr-12 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                            />

                            <button
                                type="button"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
                                className="absolute right-4 top-3.5 text-slate-400"
                            >
                                {showPassword
                                    ? <EyeOff size={20} />
                                    : <Eye size={20} />
                                }
                            </button>

                        </div>

                    </div>


                    <div>

                        <label
                            htmlFor="confirmPassword"
                            className="mb-2 block font-medium text-slate-700"
                        >
                            Confirm password
                        </label>

                        <div className="relative">

                            <Lock
                                size={20}
                                className="absolute left-4 top-3.5 text-slate-400"
                            />

                            <input
                                id="confirmPassword"
                                type={showConfirmPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(event) =>
                                    setConfirmPassword(event.target.value)
                                }
                                placeholder="Confirm your password"
                                autoComplete="new-password"
                                required
                                className="w-full rounded-xl border border-slate-300 py-3 pl-12 pr-12 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                            />

                            <button
                                type="button"
                                aria-label={showConfirmPassword ? "Hide confirmed password" : "Show confirmed password"}
                                onClick={() =>
                                    setShowConfirmPassword(!showConfirmPassword)
                                }
                                className="absolute right-4 top-3.5 text-slate-400"
                            >
                                {showConfirmPassword
                                    ? <EyeOff size={20} />
                                    : <Eye size={20} />
                                }
                            </button>

                        </div>

                    </div>


                    <div className="space-y-2">

                        {passwordRules.map((rule) => (

                            <div
                                key={rule.label}
                                className={`flex items-center gap-2 text-sm ${
                                    rule.valid
                                        ? "text-emerald-600"
                                        : "text-slate-400"
                                }`}
                            >

                                <CheckCircle size={16} />

                                {rule.label}

                            </div>

                        ))}

                    </div>



                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <UserPlus size={20} />

                        {isSubmitting ? "Creating account..." : "Create Account"}

                    </button>


                </form>


                <div className="my-6 flex items-center gap-4">

                    <div className="h-px flex-1 bg-slate-200" />

                    <span className="text-sm text-slate-500">
                        or continue with
                    </span>

                    <div className="h-px flex-1 bg-slate-200" />

                </div>


                <GoogleButton />


                <p className="mt-6 text-center text-sm text-slate-500">

                    Already have an account?{" "}

                    <Link
                        to="/login"
                        className="font-semibold text-emerald-600 hover:underline"
                    >
                        Sign In
                    </Link>

                </p>

            </div>

        </section>
    );
}
