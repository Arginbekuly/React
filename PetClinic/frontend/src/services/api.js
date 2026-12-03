import axios from "axios";

export const apiUrl = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:5000/api/v1" : "/api/v1")).replace(/\/$/, "");

const api = axios.create({
    baseURL: apiUrl,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json"
    }
});

export default api;
