
import { createContext, useContext, useState } from "react";
import api from "../services/api";

// Create authentication context
const AuthContext = createContext(null);

// Provider component
export function AuthProvider({ children }) {

    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("taskflow_user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [token, setToken] = useState(() => {
        return localStorage.getItem("taskflow_token");
    });

    // LOGIN
    const login = async (email, password) => {
        const response = await api.post("/auth/login", {
            email,
            password
        });

        const { token, data } = response.data;

        localStorage.setItem("taskflow_token", token);
        localStorage.setItem("taskflow_user", JSON.stringify(data));

        setToken(token);
        setUser(data);

        return data;
    };

    // REGISTER
    const register = async (name, email, password) => {
        const response = await api.post("/auth/register", {
            name,
            email,
            password
        });

        return response.data;
    };

    // LOGOUT
    const logout = () => {
        localStorage.removeItem("taskflow_token");
        localStorage.removeItem("taskflow_user");

        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isAuthenticated: Boolean(token),
                login,
                register,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// Custom hook to access authentication
export function useAuth() {
    return useContext(AuthContext);
}
