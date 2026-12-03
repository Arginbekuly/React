
import { Link } from "react-router-dom";

import {
    User,
    Mail,
    ShieldCheck,
    Save,
    CheckCircle,
    AlertCircle
} from "lucide-react";

import { Results, panel, textLink } from "../components/clinic.jsx";
import { useProfile } from "../hooks/useProfile.js";
import { label, timeLabel } from "../services/clinic.js";

export default function Profile() {

    const { user, fullName, setFullName, error, success, isSubmitting, handleSubmit, activity } = useProfile();

    return (
        <section className="min-h-[80vh] bg-slate-50 px-6 py-12">

            <div className="mx-auto max-w-3xl">

                {/* Page Header */}

                <h1 className="text-4xl font-bold text-slate-900">
                    My Profile
                </h1>

                <p className="mt-2 text-slate-500">
                    Manage your personal information and account settings.
                </p>

                {/* Profile Card */}

                <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">

                    {/* User Information */}

                    <div className="flex items-center gap-5 border-b border-slate-200 pb-8">

                        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">

                            <User size={42} />

                        </div>

                        <div>

                            <h2 className="text-2xl font-bold text-slate-900">
                                {user.fullName}
                            </h2>

                            <p className="mt-1 text-slate-500">
                                {user.email}
                            </p>

                            <span className="mt-2 inline-block rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-700">
                                {user.role}
                            </span>

                        </div>

                    </div>

                    {/* Personal Information */}

                    <h3 className="mb-6 mt-8 text-xl font-semibold text-slate-900">
                        Personal Information
                    </h3>

                    {/* Success Message */}

                    {success && (

                        <div role="status" className="mb-5 flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-emerald-700">

                            <CheckCircle size={20} />

                            {success}

                        </div>

                    )}

                    {/* Error Message */}

                    {error && (

                        <div role="alert" className="mb-5 flex items-center gap-3 rounded-xl bg-red-50 p-4 text-red-600">

                            <AlertCircle size={20} />

                            {error}

                        </div>

                    )}

                    {/* Profile Form */}

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-6"
                    >

                        {/* Full Name */}

                        <div>

                            <label
                                htmlFor="fullName"
                                className="mb-2 block font-medium text-slate-700"
                            >
                                Full Name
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
                                    required
                                    maxLength={100}
                                    className="w-full rounded-xl border border-slate-300 py-3 pl-12 pr-4 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                                />

                            </div>

                        </div>

                        {/* Email */}

                        <div>

                            <label
                                htmlFor="email"
                                className="mb-2 block font-medium text-slate-700"
                            >
                                Email Address
                            </label>

                            <div className="relative">

                                <Mail
                                    size={20}
                                    className="absolute left-4 top-3.5 text-slate-400"
                                />

                                <input
                                    id="email"
                                    type="email"
                                    value={user.email}
                                    readOnly
                                    className="w-full rounded-xl border border-slate-200 bg-slate-100 py-3 pl-12 pr-4 text-slate-500"
                                />

                            </div>

                        </div>

                        {/* Role */}

                        <div>

                            <label
                                htmlFor="role"
                                className="mb-2 block font-medium text-slate-700"
                            >
                                Account Role
                            </label>

                            <div className="relative">

                                <ShieldCheck
                                    size={20}
                                    className="absolute left-4 top-3.5 text-slate-400"
                                />

                                <input
                                    id="role"
                                    value={user.role}
                                    readOnly
                                    className="w-full rounded-xl border border-slate-200 bg-slate-100 py-3 pl-12 pr-4 text-slate-500"
                                />

                            </div>

                        </div>

                        {/* Save Button */}

                        <div className="flex justify-end">

                            <button
                                type="submit"
                                disabled={
                                    isSubmitting ||
                                    fullName.trim() === user.fullName
                                }
                                className="flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >

                                <Save size={20} />

                                {isSubmitting
                                    ? "Saving..."
                                    : "Save Changes"}

                            </button>

                        </div>

                    </form>

                </div>

                <section className={panel + " mt-8 space-y-4"}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-xl font-semibold">Recent appointments</h2>
                        <Link to="/appointments" className={textLink}>View appointments</Link>
                    </div>
                    <Results result={activity} empty="No appointments yet.">
                        {data => <ul className="divide-y divide-slate-200">
                            {data.items.map(item => <li className="py-3" key={item.id}>
                                <p className="font-semibold">{item.pet.name} · {item.veterinarian.user.fullName}</p>
                                <p className="text-sm text-slate-600">{timeLabel(item.startsAt)} · {label(item.status)}</p>
                            </li>)}
                        </ul>}
                    </Results>
                </section>
            </div>
        </section>
    );
}
