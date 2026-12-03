import api from "./api";

export const authService = {

    register: async (data) => {
        const response = await api.post("/auth/register", data);
        return response.data;
    },

    login: async (data) => {
        const response = await api.post("/auth/login", data);
        return response.data;
    },

    logout: async () => {
        const response = await api.post("/auth/logout");
        return response.data;
    },

    getMe: async (signal) => {
        const response = await api.get("/auth/me", { signal });
        return response.data;
    },

    googleLogin: async (credential) => {

        const response = await api.post("/auth/google", {
            credential
        });

        return response.data;

    }
};
