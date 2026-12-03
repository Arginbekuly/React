import {
    createContext,
    useState,
    useEffect,
    useCallback,
    useMemo
} from "react";

import { authService } from "../services/authService.js";
export const AuthContext = createContext(null);
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect (() => {
        let controller;
        async function checkAuth() {
            controller?.abort();
            controller = new AbortController();
            const { signal } = controller;
            setLoading(true);
            try {
                const data = await authService.getMe(signal);

                if (!signal.aborted) setUser(data.user);
            } catch (error) {
                if (!signal.aborted) setUser(null);
            } finally {
                if (!signal.aborted) setLoading(false);
            }
        }
        checkAuth();
        window.addEventListener("online", checkAuth);
        return () => {
            controller?.abort();
            window.removeEventListener("online", checkAuth);
        };
    },[]);

    const login = useCallback(async (email, password) => {
        const data = await authService.login({ email, password });

        setUser(data.user);

        return data.user;
    },[]);

    const register = useCallback( async (userData) =>{
        const data = await authService.register(userData);
        setUser(data.user);
        return data.user;
    }, []);

    const logout = useCallback(async () =>{
        await authService.logout();
        setUser(null);
        setLoading(false);

    },[]);

    const updateUser = useCallback((updatedUser) => {
        setUser(updatedUser);
    }, []);

    const googleLogin = useCallback(async (credential) => {

        const data = await authService.googleLogin(credential);

        setUser(data.user);

        return data.user;

    }, []);
    const value = useMemo(()=> ({
            user,
            loading,
            login,
            register,
            logout,
            updateUser,
            googleLogin,
            isAuthenticated: Boolean(user)
        }),[user,loading,login,register,logout,updateUser,googleLogin]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
    }
