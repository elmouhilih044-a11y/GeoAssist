import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    if (!user)
        return null;

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <header className="navbar">
            <div className="navbar-top">
                <NavLink to="/" className="brand">
                    <svg className="brand-icon" viewBox="0 0 48 48">
                        <path
                            d="M24 2 C11 2 5 11 5 21 C5 31 24 46 24 46
               C24 46 43 31 43 21 C43 10 36 2 24 2Z"
                            fill="#2563eb"
                        />
                        <path
                            d="M30 10 A9 9 0 0 0 19 21 L12 28
               Q10 31 13 34 Q16 36 19 33 L26 25
               A9 9 0 0 0 36 15 L29 21 L24 16 Z"
                            fill="white"
                        />
                    </svg>
                    <span>GeoAssist</span>
                </NavLink>
                <div className="user-info">
                    <div>
                        <span>{user.name}</span>

                        <small>
                            {user.role === "client"
                                ? "Espace client"
                                : "Espace technicien"}
                        </small>
                    </div>

                    <button onClick={handleLogout}>
                        Déconnexion
                    </button>
                </div>
            </div>

            <nav className="nav-links">
                {user.role === "client" ? (
                    <>
                        <NavLink to="/client/sites">
                            Mes sites
                        </NavLink>

                        <NavLink to="/client/interventions">
                            Mes interventions
                        </NavLink>

                        <NavLink to="/client/statistiques">
                            Statistiques
                        </NavLink>
                    </>
                ) : (
                    <>
                        <NavLink to="/technicien/disponibilite">
                            Disponibilité
                        </NavLink>

                        <NavLink to="/technicien/recherche">
                            Recherche
                        </NavLink>

                        <NavLink to="/technicien/missions">
                            Mes missions
                        </NavLink>
                    </>
                )}
            </nav>
        </header>
    )
}