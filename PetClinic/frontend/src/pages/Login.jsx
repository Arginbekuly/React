import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
    PawPrint,
    Mail,
    Lock,
    Eye,
    EyeOff,
    LogIn,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import GoogleButton from "../components/GoogleButton.jsx";

export default function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState("")
    const { login } = useAuth()
    const navigate = useNavigate()
    const [isSubmitting, setIsSubmitting] = useState(false)
    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");

        if (!email.trim() || !password) {

            setError("Please fill in all fields.");
            return;

        }

        setIsSubmitting(true);

        try {

            await login(email, password);

            navigate("/dashboard", { replace: true });
        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to sign in. Please try again."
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

                    <h1 className="text-3xl font-bold text-slate-900">Welcome back</h1>

                    <p className="mt-2 text-slate-500">Sign in to your PetClinic account</p>
                </div>



            {error && (
                <div role = "alert"  className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
                    { error }
                </div>
            )}

            <form onSubmit={ handleSubmit } className="space-y-5">
                <div>
                    <label htmlFor="email" className="mb-2 block font-medium text-slate-700">
                        Email address
                    </label>

                    <div className="relative">
                        <Mail size = { 20 } className="absolute left-4 top-3.5 text-slate-400"/>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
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
                            placeholder="Enter your password"
                            autoComplete="current-password"
                            required
                            className="w-full rounded-xl border border-slate-300 py-3 pl-12 pr-12 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                        />

                        <button
                            type="button"
                            aria-label={
                                showPassword
                                    ? "Hide password"
                                    : "Show password"
                            }
                            onClick={() =>
                                setShowPassword(!showPassword)
                            }
                            className="absolute right-4 top-3.5 text-slate-400"
                        >
                            {showPassword ? (
                                <EyeOff size={20} />
                            ) : (
                                <Eye size={20} />
                            )}
                        </button>

                    </div>

                </div>


                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <LogIn size={20} />

                    {isSubmitting ? "Signing in..." : "Sign In"}

                </button>


            </form>

            <div className="my-6 flex items-center gap-4">
                <div className="h-px flex-1 bg-slate-200" />
                    <span className="text-sm text-slate-500">or continue with</span>
                    <div className="h-px flex-1 bg-slate-200" />
                </div>

                <GoogleButton />

                <p className="mt-6 text-center text-sm text-slate-500">
                Don't have an account?{" "}
                <Link to="/signup" className="font-semibold text-emerald-600 hover:underline">
                    Sign Up
                </Link>
            </p>
            </div>
        </section>
    )
}
