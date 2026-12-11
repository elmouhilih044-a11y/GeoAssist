import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import * as interventionService from "../../services/interventionService";
import { getErrorMessage } from "../../services/api";
import Map from "../../components/Map";

export default function Recherche() {
    const { user, refreshUser } = useAuth();
    const navigate = useNavigate();

    const [rayon, setRayon] = useState("10");
    const [searchedRadius, setSearchedRadius] = useState(null);
    const [interventions, setInterventions] = useState([]);
    const [activeMission, setActiveMission] = useState(false);

    const [searched, setSearched] = useState(false);
    const [loading, setLoading] = useState(false);
    const [checking, setChecking] = useState(true);
    const [taking, setTaking] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadData = async () => {
            try {
                await refreshUser();

                const missions =
                    await interventionService.getInterventions();

                setActiveMission(
                    missions.some(
                        (mission) =>
                            mission.status === "affectee" ||
                            mission.status === "en_cours"
                    )
                );
            } catch (error) {
                setError(getErrorMessage(error));
            } finally {
                setChecking(false);
            }
        };

        loadData();
    }, []);

    const eligible =
        user.isAvailable &&
        user.location?.coordinates?.length === 2 &&
        !activeMission;

    const handleSearch = async (event) => {
        event.preventDefault();

        setError("");
        setInterventions([]);
        setSearched(false);
        setSearchedRadius(null);

        const distance = Number(rayon);

        if (
            !Number.isFinite(distance) ||
            distance < 0.1 ||
            distance > 50
        ) {
            setError("Le rayon doit être compris entre 0,1 et 50 km.");
            return;
        }

        setLoading(true);

        try {
            const data =
                await interventionService.getNearbyInterventions(
                    distance
                );

            setInterventions(data);
            setSearchedRadius(distance);
            setSearched(true);
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    const handleTakeCharge = async (id) => {
        const confirmed = window.confirm(
            "Voulez-vous prendre en charge cette intervention ?"
        );

        if (!confirmed) return;

        setError("");
        setTaking(true);

        try {
            await interventionService.takeCharge(id, searchedRadius);

            navigate(`/interventions/${id}`, {
                state: {
                    success: "Intervention prise en charge avec succès."
                }
            });
        } catch (error) {
            setError(getErrorMessage(error));

            if (error.response?.status === 409) {
                setInterventions([]);
                setSearched(false);
                setSearchedRadius(null);
            }
        } finally {
            setTaking(false);
        }
    };

    return (
        <main className="container">
            <div className="page-header">
                <div>
                    <h1>Trouver une intervention</h1>

                    <p>
                        Recherchez les demandes disponibles près de vous.
                    </p>
                </div>

                <div className="availability-state">
                    <span className={
                        `availability-dot ${
                            user.isAvailable ? "available" : ""
                        }`
                    }></span>

                    {user.isAvailable
                        ? "Disponible"
                        : "Indisponible"}
                </div>
            </div>

            {error && <p className="error" role="alert">{error}</p>}

            {checking ? (
                <p>Vérification de votre disponibilité...</p>
            ) : (
                <>
                    {!user.isAvailable && (
                        <p className="info">
                            Rendez-vous disponible pour rechercher une demande.
                            {" "}
                            <Link to="/technicien/disponibilite">
                                Modifier ma disponibilité
                            </Link>
                        </p>
                    )}

                    {user.location?.coordinates?.length !== 2 && (
                        <p className="info">
                            Votre position doit être enregistrée.
                            {" "}
                            <Link to="/technicien/disponibilite">
                                Enregistrer ma position
                            </Link>
                        </p>
                    )}

                    {activeMission && (
                        <p className="info">
                            Vous avez déjà une mission active.
                            {" "}
                            <Link to="/technicien/missions">
                                Consulter ma mission
                            </Link>
                        </p>
                    )}

                    <section className="card">
                        <form
                            className="filters"
                            onSubmit={handleSearch}
                        >
                            <div>
                                <label htmlFor="rayon">
                                    Rayon de recherche (km)
                                </label>

                                <input
                                    id="rayon"
                                    type="number"
                                    min="0.1"
                                    max="50"
                                    step="0.1"
                                    value={rayon}
                                    onChange={(e) => {
                                        setRayon(e.target.value);
                                        setInterventions([]);
                                        setSearched(false);
                                        setSearchedRadius(null);
                                    }}
                                    required
                                    disabled={loading || taking}
                                />
                            </div>

                            <button disabled={
                                !eligible || loading || taking
                            }>
                                {loading
                                    ? "Recherche..."
                                    : "Rechercher"}
                            </button>
                        </form>

                        <small>
                            Jusqu'à 5 interventions dans un rayon
                            de 0,1 à 50 km.
                        </small>
                    </section>

                    <div className="search-layout">
                        <section className="card">
                            <h2>Carte des interventions</h2>

                            <Map
                                location={user.location}
                                markers={interventions}
                                positionLabel="Ma position"
                                rayon={searchedRadius}
                                isTechnician={true}
                            />

                            <p className="muted">
                                Point orange : votre position.
                                Marqueurs bleus : interventions disponibles.
                            </p>
                        </section>

                        <section className="card">
                            <div className="section-title">
                                <h2>Résultats</h2>

                                {searched && (
                                    <small>
                                        {interventions.length} résultat(s)
                                    </small>
                                )}
                            </div>

                            {loading && <p>Recherche en cours...</p>}

                            {!searched && !loading && (
                                <p className="empty-state">
                                    Choisissez un rayon et lancez
                                    une recherche.
                                </p>
                            )}

                            {searched && interventions.length === 0 && (
                                <div className="empty-state">
                                    <p>Aucune intervention trouvée.</p>

                                    <small>
                                        Essayez un rayon plus grand.
                                    </small>
                                </div>
                            )}

                            {interventions.map((intervention) => (
                                <article
                                    key={intervention._id}
                                    className="list-item"
                                >
                                    <h3>{intervention.title}</h3>

                                    <p className="muted">
                                        {intervention.siteName}
                                        {" — "}
                                        {intervention.sector}
                                    </p>

                                    <span className="distance">
                                        {intervention.distanceKm} km
                                    </span>

                                    <small> à vol d'oiseau</small>

                                    <div className="actions">
                                        <button
                                            className="primary"
                                            onClick={() =>
                                                handleTakeCharge(
                                                    intervention._id
                                                )
                                            }
                                            disabled={taking || !eligible}
                                        >
                                            {taking
                                                ? "Traitement..."
                                                : "Prendre en charge"}
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </section>
                    </div>
                </>
            )}
        </main>
    );
}