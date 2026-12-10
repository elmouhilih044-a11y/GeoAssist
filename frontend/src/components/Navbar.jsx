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
                    <span className="brand-mark"></span>
                    GeoAssist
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