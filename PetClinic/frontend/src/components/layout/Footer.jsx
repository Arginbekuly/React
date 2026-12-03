
import { PawPrint } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
    return (
        <footer className="bg-slate-900 text-slate-300">

            <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-3">

                <div>
                    <div className="mb-4 flex items-center gap-3">
                        <PawPrint className="text-emerald-400" size={30} />
                        <h2 className="text-2xl font-bold text-white">
                            PetClinic
                        </h2>
                    </div>

                    <p className="leading-relaxed">
                        A modern platform for managing your pets,
                        booking veterinary appointments, and tracking
                        their health.
                    </p>
                </div>

                <div>
                    <h3 className="mb-4 font-semibold text-white">
                        Quick Links
                    </h3>

                    <div className="flex flex-col gap-3">
                        <Link to="/">Home</Link>
                        <Link to="/about">About</Link>
                        <Link to="/veterinarians">Veterinarians</Link>
                        <Link to="/login">Login</Link>
                    </div>
                </div>

                <div>
                    <h3 className="mb-4 font-semibold text-white">
                        Pet Health Management
                    </h3>

                    <p>Veterinary appointments</p>
                    <p>Medical records</p>
                    <p>Vaccination reminders</p>
                </div>

            </div>

            <div className="border-t border-slate-700 py-5 text-center text-sm">
                © {new Date().getFullYear()} PetClinic.
                All rights reserved.
            </div>

        </footer>
    );
}
