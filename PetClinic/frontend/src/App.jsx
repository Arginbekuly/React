import { lazy, Suspense } from "react";
import { BrowserRouter, HashRouter, Route, Routes } from "react-router-dom";
import Home from "./pages/Home.jsx";
import MainLayout from "./components/layout/MainLayout.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import About from "./pages/About.jsx";
import NotFound from "./pages/NotFound.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

const Profile = lazy(() => import("./pages/Profile.jsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const Pets = lazy(() => import("./pages/Pets.jsx"));
const PetDetails = lazy(() => import("./pages/PetDetails.jsx"));
const PetPassport = lazy(() => import("./pages/PetPassport.jsx"));
const PetForm = lazy(() => import("./pages/PetForm.jsx"));
const Veterinarians = lazy(() => import("./pages/Veterinarians.jsx"));
const VeterinarianDetails = lazy(() => import("./pages/VeterinarianDetails.jsx"));
const Appointments = lazy(() => import("./pages/Appointments.jsx"));
const Notifications = lazy(() => import("./pages/Notifications.jsx"));
const MedicalRecords = lazy(() => import("./pages/MedicalRecords.jsx"));
const AdminUsers = lazy(() => import("./pages/AdminUsers.jsx"));
const AdminVeterinarians = lazy(() => import("./pages/AdminVeterinarians.jsx"));

export default function App() {
    const Router = import.meta.env.VITE_ROUTER_MODE === "hash" ? HashRouter : BrowserRouter;
    return <Router>
        <Suspense fallback={<p role="status" className="px-6 py-12 text-center text-emerald-800">Loading page…</p>}>
            <Routes>
                <Route element={<MainLayout />}>
                    <Route index element={<Home />} />
                    <Route path="about" element={<About />} />
                    <Route path="login" element={<Login />} />
                    <Route path="signup" element={<Signup />} />
                    <Route path="veterinarians" element={<Veterinarians />} />
                    <Route path="veterinarians/:id" element={<VeterinarianDetails />} />
                    <Route element={<ProtectedRoute />}>
                        <Route path="dashboard" element={<Dashboard />} />
                        <Route path="profile" element={<Profile />} />
                        <Route path="pets" element={<Pets />} />
                        <Route path="pets/:id" element={<PetDetails />} />
                        <Route path="pets/:id/passport" element={<PetPassport />} />
                        <Route path="appointments" element={<Appointments />} />
                    </Route>
                    <Route element={<ProtectedRoute roles={["OWNER"]} />}>
                        <Route path="pets/new" element={<PetForm />} />
                        <Route path="pets/:id/edit" element={<PetForm />} />
                        <Route path="notifications" element={<Notifications />} />
                    </Route>
                    <Route element={<ProtectedRoute roles={["VET"]} />}>
                        <Route path="medical-records" element={<MedicalRecords />} />
                    </Route>
                    <Route element={<ProtectedRoute roles={["ADMIN"]} />}>
                        <Route path="admin/users" element={<AdminUsers />} />
                        <Route path="admin/veterinarians" element={<AdminVeterinarians />} />
                    </Route>
                    <Route path="*" element={<NotFound />} />
                </Route>
            </Routes>
        </Suspense>
    </Router>;
}
