import { useState } from "react"
import { Navigate, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { getErrorMessage } from "../services/api"

export default function Login() {
    const { user, login } = useAuth()
    const navigate = useNavigate()

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    if (user) {
        return <Navigate to="/" replace />;
    }

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("")
        setLoading(true)

        try {
            const connectedUser = await login(email, password);

            navigate(
                connectedUser.role === "client"
                    ? "/client/sites"
                    : "/technicien/disponibilite"
            );
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="login-page">
            <div className="login-content">

                <div className="login-brand">
                    <div className="brand">
                        <span className="brand-mark"></span>
                        GeoAssist
                    </div>

                    <p>Gestion des interventions techniques</p>
                </div>

                <form
                    className="login-form"
                    onSubmit={handleSubmit}
                >
                    <h1>Connexion</h1>

                    <p className="muted">
                        Accédez à votre espace de travail.
                    </p>

                    {error && (
                        <p className="error" role="alert">
                            {error}
                        </p>
                    )}

                    <div>
                        <label htmlFor="email">
                            Adresse email
                        </label>

                        <input
                            id="email"
                            type="email"
                            placeholder="nom@exemple.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="password">
                            Mot de passe
                        </label>

                        <input
                            id="password"
                            type="password"
                            placeholder="Votre mot de passe"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                            required
                        />
                    </div>

                    <button
                        className="primary"
                        disabled={loading}
                    >
                        {loading
                            ? "Connexion en cours..."
                            : "Se connecter"}
                    </button>
                </form>

                <p className="login-footer">
                    GeoAssist — Interventions de proximité
                </p>
            </div>
        </main>
    )
}