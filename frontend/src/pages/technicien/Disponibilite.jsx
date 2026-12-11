import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import * as technicienService from "../../services/technicienService";
import { getErrorMessage } from "../../services/api";
import Map from "../../components/Map";

export default function Disponibilite() {
    const { user, refreshUser } = useAuth();

    const [location, setLocation] = useState(user.location || null);
    const [loading, setLoading] = useState(false);
    const [locating, setLocating] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        refreshUser().catch((error) => {
            setError(getErrorMessage(error));
        });
    }, []);

    useEffect(() => {
        setLocation(user.location || null);
    }, [user.location]);

    const handleAvailability = async () => {
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            await technicienService.updateAvailability(
                !user.isAvailable
            );

            await refreshUser();
            setSuccess("Disponibilité mise à jour.");
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    const getPosition = () => {
        setError("");
        setSuccess("");

        if (!navigator.geolocation) {
            setError(
                "Géolocalisation indisponible. Utilisez la carte."
            );
            return;
        }

        setLocating(true);

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocation({
                    type: "Point",
                    coordinates: [
                        position.coords.longitude,
                        position.coords.latitude
                    ]
                });

                setLocating(false);
            },
            () => {
                setError(
                    "Impossible de récupérer votre position. Sélectionnez-la sur la carte."
                );

                setLocating(false);
            },
            { timeout: 10000 }
        );
    };

    const handleSavePosition = async () => {
        setError("");
        setSuccess("");

        if (location?.coordinates?.length !== 2) {
            setError("Veuillez sélectionner une position.");
            return;
        }

        setLoading(true);

        try {
            await technicienService.updateLocation(location);
            await refreshUser();

            setSuccess("Votre position a été enregistrée.");
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="container">
            <div className="page-header">
                <div>
                    <h1>Ma disponibilité</h1>
                    <p>
                        Gérez votre disponibilité et votre position.
                    </p>
                </div>
            </div>

            {error && <p className="error" role="alert">{error}</p>}
            {success && <p className="success" role="status">{success}</p>}

            <section className="card">
                <div className="availability-row">
                    <div>
                        <h2>Mon état actuel</h2>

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

                        <p className="muted">
                            Votre disponibilité n'interrompt pas
                            vos missions déjà acceptées.
                        </p>
                    </div>

                    <button
                        className={
                            user.isAvailable
                                ? "secondary"
                                : "primary"
                        }
                        onClick={handleAvailability}
                        disabled={loading || locating}
                    >
                        {user.isAvailable
                            ? "Me rendre indisponible"
                            : "Me rendre disponible"}
                    </button>
                </div>
            </section>

            <section className="card">
                <h2>Ma position géographique</h2>

                <div className="two-columns">
                    <div>
                        <p>
                            Enregistrez votre position pour trouver
                            les interventions à proximité.
                        </p>

                        <button
                            className="secondary"
                            onClick={getPosition}
                            disabled={loading || locating}
                        >
                            {locating
                                ? "Localisation..."
                                : "Utiliser ma position actuelle"}
                        </button>

                        <p className="muted">
                            Ou cliquez directement sur la carte
                            pour sélectionner une position.
                        </p>

                        {location?.coordinates?.length === 2 && (
                            <div className="coordinates">
                                <p>
                                    Longitude :
                                    {" "}
                                    {location.coordinates[0].toFixed(5)}
                                </p>

                                <p>
                                    Latitude :
                                    {" "}
                                    {location.coordinates[1].toFixed(5)}
                                </p>
                            </div>
                        )}

                        <div className="actions">
                            <button
                                className="primary"
                                onClick={handleSavePosition}
                                disabled={
                                    loading ||
                                    locating ||
                                    location?.coordinates?.length !== 2
                                }
                            >
                                {loading
                                    ? "Enregistrement..."
                                    : "Enregistrer ma position"}
                            </button>
                        </div>

                        <p className="muted">
                            Dernière mise à jour :
                            {" "}
                            {user.locationUpdatedAt
                                ? new Date(
                                    user.locationUpdatedAt
                                ).toLocaleString("fr-FR")
                                : "Aucune position enregistrée"}
                        </p>
                    </div>

                    <Map
                        location={location}
                        onSelect={
                            loading || locating
                                ? undefined
                                : setLocation
                        }
                        positionLabel="Ma position"
                        isTechnician={true}
                    />
                </div>
            </section>
        </main>
    );
}