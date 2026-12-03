export const species = ["DOG", "CAT", "RABBIT", "BIRD", "OTHER"];
export const genders = ["MALE", "FEMALE", "UNKNOWN"];
export const statuses = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "REJECTED"];

export function label(value) {
    return value.charAt(0) + value.slice(1).toLowerCase();
}

export function listPath(path, params = {}) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value !== "" && value != null) query.set(key, value);
    }
    return query.size ? path + "?" + query.toString() : path;
}

export function dateLabel(value) {
    return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(value));
}

export function timeLabel(value) {
    return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export function localDay(value = new Date()) {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
}

export function localDayRange(day) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
    const from = new Date(day + "T00:00:00");
    if (!Number.isFinite(from.getTime())) return null;
    const to = new Date(from);
    to.setDate(to.getDate() + 1);
    return { from: from.toISOString(), to: to.toISOString() };
}

export function ageLabel(birthDate) {
    const today = new Date().toISOString().slice(0, 10);
    const years = Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4))
        - Number(today.slice(5) < birthDate.slice(5, 10));
    return years > 0 ? years + (years === 1 ? " year" : " years") : "Under 1 year";
}
