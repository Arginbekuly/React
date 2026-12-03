import api, { apiUrl } from "./api.js";

export async function readClinic(path, signal) {
    return (await api.get(path, { signal })).data;
}

export async function readVeterinarians(path, signal) {
    const response = await fetch(apiUrl + path, { credentials: "omit", signal });
    if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw Object.assign(new Error("Directory request failed"), {
            publicMessage: body.message || "The veterinarian directory is unavailable."
        });
    }
    return response.json();
}

export const clinicApi = {
    savePet: (id, data) => id ? api.put("/pets/" + id, data) : api.post("/pets", data),
    removePet: id => api.delete("/pets/" + id),
    bookAppointment: data => api.post("/appointments", data),
    setAppointmentStatus: (id, status) => api.patch("/appointments/" + id + "/status", { status }),
    saveCareRecord: (path, id, data) => id ? api.put(path + "/" + id, data) : api.post(path, data),
    markReminderRead: id => api.patch("/notifications/" + id + "/read"),
    markAppointmentNotificationRead: id => api.patch("/notifications/appointments/" + id + "/read"),
    updateUser: (id, data) => api.patch("/admin/users/" + id, data),
    saveVeterinarian: (id, data) => id ? api.put("/admin/veterinarians/" + id, data) : api.post("/admin/veterinarians", data),
    deactivateVeterinarian: id => api.delete("/admin/veterinarians/" + id)
};
