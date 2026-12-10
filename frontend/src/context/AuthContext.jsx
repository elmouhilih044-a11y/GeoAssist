import { createContext, useContext, useEffect, useState } from "react";
import * as authService from "../services/authService";

const AuthContext = createContext()
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const refreshUser = async () => {
        const data = await authService.getMe();
        setUser(data.user || data);
    }
    const loadUser = async () => {
        setLoading(true)
        setError("")

        try {
            if (localStorage.getItem("token")) {
                await refreshUser();
            }
        } catch (error) {
            if (error.response?.status !== 401) {
                setError("Impossible de récupérer la session.");
            }
        } finally {
            setLoading(false);
        }
    }
    useEffect(() => {
        loadUser();
    }, [])
    const login = async (email, password) => {
        const data = await authService.login(email, password)
        localStorage.setItem("token", data.token)
        setUser(data.user)
        return data.user
    }
    const logout = () => {
        localStorage.removeItem("token")
        setUser(null)
        setError("")
    }

    return (
        <AuthContext.Provider
            value={{ user, login, logout, refreshUser }}
        >
            {loading ? (
                <p>Chargement de la session...</p>
            ) : error ? (
                <div className="container">
                    <p className="error">{error}</p>
                    <button onClick={loadUser}>Réessayer</button>
                    <button onClick={logout}>Se déconnecter</button>
                </div>
            ) : children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    return useContext(AuthContext);
}