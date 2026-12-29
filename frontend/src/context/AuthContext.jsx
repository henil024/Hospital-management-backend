import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Page reload par check karega ki user already logged in hai ya nahi
    useEffect(() => {
        const fetchCurrentUser = async () => {
            const token = localStorage.getItem("accessToken");
            if (!token) {
                setLoading(false);
                return;
            }
            try {
                const res = await api.get("/users/me");
                setUser(res.data?.data || null);
            } catch (error) {
                localStorage.removeItem("accessToken");
                localStorage.removeItem("refreshToken");
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        fetchCurrentUser();
    }, []);

    const login = async (email, password) => {
        const res = await api.post("/users/login", { email, password });
        const { user: loggedInUser, accessToken, refreshToken } = res.data.data;

        localStorage.setItem("accessToken", accessToken);
        if (refreshToken) localStorage.setItem("refreshToken", refreshToken);
        setUser(loggedInUser);
        return loggedInUser;
    };

    const register = async (formData) => {
        const res = await api.post("/users/register", formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        return res.data.data;
    };

    const logout = async () => {
        try {
            await api.post("/users/logout");
        } catch (error) {
            // Token expire hone par bhi client state clear ho jayega
        } finally {
            localStorage.removeItem("accessToken");
            localStorage.removeItem("refreshToken");
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);