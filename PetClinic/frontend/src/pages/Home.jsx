import { Link } from 'react-router-dom';
import {
    PawPrint,
    CalendarDays,
    HeartPulse,
    ShieldCheck,
    ArrowRight,
    Stethoscope,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth.js";

const features = [
    {
        icon: PawPrint,
        title: 'Pet Management',
        description: "Create profiles for your pets and manage their personal information.",
    },
    {
        icon: CalendarDays,
        title: "Easy Appointments",
        description:
            "Find veterinarians and book appointments online.",
    },
    {
        icon: HeartPulse,
        title: "Medical Records",
        description:
            "Access your pet's complete medical and treatment history.",
    },
    {
        icon: ShieldCheck,
        title: "Vaccination Reminders",
        description:
            "Keep track of upcoming vaccinations and never miss an important date.",
    },
];

export default function Home() {
    const { user, loading } = useAuth();

    return (
        <>
        <section className="bg-emerald-50">
            <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 lg:grid-cols-2">

                <div>
                    <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-sm font-medium text-emerald-700">
                        <HeartPulse size = {18}/>
                        Your pet's health comes first
                    </div>

                    <h1 className="text-5xl font-bold leading-tight text-slate-900 lg:text-6xl">
                        Better care for your
                        <span className="text-emerald-600">{" "}best friend.</span>
                    </h1>

                    <p className="mt-6 text-lg leading-relaxed text-slate-600">
                        Manage your pets, book veterinary appointments,
                        access medical records, and keep track of
                        vaccinations — all in one place.
                    </p>

                    <div className="mt-8 flex flex-wrap gap-4">

                        {!loading && <Link to={user ? "/dashboard" : "/signup"} className="flex items-center gap-2 rounded-xl bg-emerald-600 px-7 py-4 font-semibold text-white hover:bg-emerald-700">
                            {user ? "Open Dashboard" : "Get Started"}
                            <ArrowRight size = {20}/>
                        </Link>}

                        <Link to = "/veterinarians" className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-7 py-4 font-semibold text-slate-800 hover:bg-slate-100">
                            <Stethoscope size = {20} />
                            Find a Vet
                        </Link>
                    </div>
                </div>

                <img
                    src={import.meta.env.BASE_URL + "images/hero-pets.jpg"}
                    alt="Happy pets receiving veterinary care"
                    className="h-[440px] w-full rounded-3xl object-cover shadow-xl"/>
            </div>
        </section>

        <section className="bg-white py-24">

            <div className="mx-auto max-w-7xl px-6">

                <div className="mb-14 text-center">
                    <p className="font-semibold text-emerald-600">
                        OUR FEATURES
                    </p>

                    <h2 className="mt-3 text-4xl font-bold text-slate-900">
                        Everything your pet needs
                    </h2>

                    <p className="mt-4 text-slate-500">
                        Simple and convenient pet health management.
                    </p>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

                    {features.map((feature) => {
                        const Icon = feature.icon;

                        return (
                            <article
                                key={feature.title}
                                className="rounded-2xl border border-slate-200 bg-white p-7 transition hover:-translate-y-1 hover:shadow-lg"
                            >

                                <div className="mb-5 inline-flex rounded-xl bg-emerald-100 p-4 text-emerald-600">
                                    <Icon size={30} />
                                </div>

                                <h3 className="mb-3 text-xl font-semibold text-slate-900">
                                    {feature.title}
                                </h3>

                                <p className="leading-relaxed text-slate-600">
                                    {feature.description}
                                </p>

                            </article>
                        );
                    })}

                </div>

            </div>

        </section>

        {!loading && !user && <section className="bg-emerald-600 px-6 py-20 text-center text-white">

            <h2 className="text-4xl font-bold">
                Give your pet the care they deserve.
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-emerald-100">
                Join PetClinic and manage your pet's health
                with confidence.
            </p>

            <Link
                to="/signup"
                className="mt-8 inline-block rounded-xl bg-white px-8 py-4 font-semibold text-emerald-700 hover:bg-emerald-50"
            >
                Create an Account
            </Link>

        </section>}
    </>
    );
}
