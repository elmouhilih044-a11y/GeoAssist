import { useEffect, useState } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import * as interventionService from "../services/interventionService";
import { getErrorMessage } from "../services/api";
import Map from "../components/Map";

const statusLabels = {
    a_prendre_en_charge: "À prendre en charge",
    affectee: "Affectée",
    en_cours: "En cours",
    terminee: "Terminée"
};

const steps = [
    "a_prendre_en_charge",
    "affectee",
    "en_cours",
    "terminee"
];

export default function InterventionDetails() {
    const { id } = useParams();
    const { user } = useAuth();
    const routerLocation = useLocation();

    const [intervention, setIntervention] = useState(null);
    const [text, setText] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(
        routerLocation.state?.success || ""
    );

    const loadIntervention = async () => {
        setLoading(true);

        try {
            const data = await interventionService.getInterventionById(id);

            setIntervention(data);
        } catch (error) {
            setError(getErrorMessage(error));
            setIntervention(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setError("");
        loadIntervention();
    }, [id]);

    const handleStatus = async (status) => {
        setError("");
        setSuccess("");
        setSaving(true);

        try {
            await interventionService.updateStatus(id, status);

            setSuccess(
                status === "terminee"
                    ? "Intervention terminée avec succès."
                    : "Intervention démarrée avec succès."
            );

            await loadIntervention();
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setSaving(false);
        }
    };

    const handleNote = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!text.trim()) {
            setError("La note ne peut pas être vide.");
            return;
        }

        setSaving(true);

        try {
            await interventionService.addNote(id, text.trim());

            setText("");
            setSuccess("Observation ajoutée avec succès.");

            await loadIntervention();
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setSaving(false);
        }
    };

    const formatDate = (date) => {
        return date
            ? new Date(date).toLocaleString("fr-FR")
            : "Non renseignée";
    };

    const backLink =
        user.role === "client"
            ? "/client/interventions"
            : "/technicien/missions";

    if (loading) {
        return (
            <main className="container">
                <p>Chargement de l'intervention...</p>
            </main>
        );
    }

    if (!intervention) {
        return (
            <main className="container">
                <p className="error">
                    {error || "Intervention introuvable."}
                </p>

                <Link to={backLink}>
                    Retour à la liste
                </Link>
            </main>
        );
    }

    const isClosed = intervention.status === "terminee";

    const currentStep = steps.indexOf(intervention.status);

    const technicianId =
        intervention.technicianId?._id ||
        intervention.technicianId;

    const isAssignedTechnician =
        user.role === "technicien" &&
        technicianId === (user._id || user.id);

    return (
        <main className="container">

            <Link to={backLink}>
                ← Retour à la liste
            </Link>

            <div className="page-header">
                <div>
                    <h1>{intervention.title}</h1>

                    <p>
                        Suivi et informations de l'intervention.
                    </p>
                </div>

                <span className={`status ${intervention.status}`}>
                    {statusLabels[intervention.status]}
                </span>
            </div>

            {error && (
                <p className="error" role="alert">
                    {error}
                </p>
            )}

            {success && (
                <p className="success" role="status">
                    {success}
                </p>
            )}

            <section className="card">
                <h2>Progression de l'intervention</h2>

                <div className="progress">
                    {steps.map((step, index) => (
                        <div
                            key={step}
                            className={`progress-step ${
                                index === currentStep
                                    ? "current"
                                    : index < currentStep
                                        ? "done"
                                        : ""
                            }`}
                        >
                            {statusLabels[step]}
                        </div>
                    ))}
                </div>
            </section>

            <section className="card">
                <h2>Informations de l'intervention</h2>

                <div className="two-columns">

                    <div>
                        <p>
                            <strong>Description</strong>
                        </p>

                        <p>{intervention.description}</p>

                        <p>
                            <strong>Site :</strong>
                            {" "}{intervention.siteId?.name}
                        </p>

                        <p>
                            <strong>Adresse :</strong>
                            {" "}{intervention.siteId?.address}
                        </p>

                        <p>
                            <strong>Secteur :</strong>
                            {" "}{intervention.sectorId?.label}
                        </p>

                        <p>
                            <strong>Client :</strong>
                            {" "}{intervention.clientId?.name || "—"}
                        </p>

                        <p>
                            <strong>Technicien :</strong>
                            {" "}
                            {intervention.technicianId?.name ||
                                "Non affecté"}
                        </p>

                        <p>
                            <strong>Date de création :</strong>
                            {" "}{formatDate(intervention.createdAt)}
                        </p>

                        {isClosed && (
                            <p>
                                <strong>Date de clôture :</strong>
                                {" "}{formatDate(intervention.closedAt)}
                            </p>
                        )}

                        {isAssignedTechnician && (
                            <div className="actions">

                                {intervention.status === "affectee" && (
                                    <button
                                        className="primary"
                                        onClick={() => handleStatus("en_cours")}
                                        disabled={saving}
                                    >
                                        {saving
                                            ? "Traitement..."
                                            : "Démarrer l'intervention"}
                                    </button>
                                )}

                                {intervention.status === "en_cours" && (
                                    <button
                                        className="primary"
                                        disabled={saving}
                                        onClick={() => {
                                            if (window.confirm(
                                                "Confirmer la clôture définitive de cette intervention ?"
                                            )) {
                                                handleStatus("terminee");
                                            }
                                        }}
                                    >
                                        {saving
                                            ? "Traitement..."
                                            : "Terminer l'intervention"}
                                    </button>
                                )}

                            </div>
                        )}
                    </div>

                    <div>
                        <h3>Localisation du site</h3>

                        <Map
                            location={
                                intervention.location ||
                                intervention.siteId?.location
                            }
                            positionLabel={intervention.siteId?.name}
                        />
                    </div>

                </div>
            </section>

            <div className="two-columns">

                <section className="card">
                    <h2>Observations</h2>

                    {(!intervention.notes ||
                        intervention.notes.length === 0) && (
                        <p className="empty-state">
                            Aucune observation pour le moment.
                        </p>
                    )}

                    {intervention.notes?.map((note, index) => (
                        <div
                            className="list-item"
                            key={note._id || index}
                        >
                            <strong>
                                {note.authorId?.name || "Auteur"}
                            </strong>

                            <p>{note.text}</p>

                            <small>
                                {formatDate(note.date || note.createdAt)}
                            </small>
                        </div>
                    ))}

                    {!isClosed ? (
                        <form onSubmit={handleNote}>
                            <label htmlFor="note">
                                Nouvelle observation
                            </label>

                            <textarea
                                id="note"
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                placeholder="Saisissez votre observation..."
                                minLength={1}
                                maxLength={1000}
                                required
                            />

                            <small>
                                {text.length}/1000 caractères
                            </small>

                            <button disabled={saving || !text.trim()}>
                                {saving
                                    ? "Enregistrement..."
                                    : "Ajouter une observation"}
                            </button>
                        </form>
                    ) : (
                        <p className="info">
                            Cette intervention est clôturée.
                            Vous ne pouvez plus ajouter d'observations.
                        </p>
                    )}

                </section>

                <section className="card">
                    <h2>Historique</h2>

                    {(!intervention.history ||
                        intervention.history.length === 0) && (
                        <p className="empty-state">
                            Aucun événement enregistré.
                        </p>
                    )}

                    {intervention.history?.map((event, index) => (
                        <div
                            className="history-item"
                            key={event._id || index}
                        >
                            <strong>
                                {statusLabels[event.status] || event.status}
                            </strong>

                            <p>
                                Par : {event.actorId?.name || "Utilisateur"}
                            </p>

                            <small>
                                {formatDate(event.date || event.createdAt)}
                            </small>
                        </div>
                    ))}

                </section>

            </div>
        </main>
    );
}