import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import * as interventionService from "../../services/interventionService";
import * as secteurService from "../../services/secteurService";
import * as siteService from "../../services/siteService";
import { getErrorMessage } from "../../services/api";
import Map from "../../components/Map";

const emptyForm = {
    title: "",
    description: "",
    siteId: ""
};

const statusLabels = {
    a_prendre_en_charge: "À prendre en charge",
    affectee: "Affectée",
    en_cours: "En cours",
    terminee: "Terminée"
};

export default function Interventions() {
    const [interventions, setInterventions] = useState([]);
    const [sites, setSites] = useState([]);
    const [secteurs, setSecteurs] = useState([]);

    const [form, setForm] = useState(emptyForm);
    const [showForm, setShowForm] = useState(false);
    const [status, setStatus] = useState("");
    const [sectorId, setSectorId] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadInterventions = async (filters = {}) => {
        setLoading(true);

        try {
            const data =
                await interventionService.getInterventions(filters);

            setInterventions(data);
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const loadData = async () => {
            try {
                const [siteData, secteurData] = await Promise.all([
                    siteService.getSites(),
                    secteurService.getSecteurs()
                ]);

                setSites(siteData);
                setSecteurs(secteurData);
            } catch (error) {
                setError(getErrorMessage(error));
            }
        };

        loadData();
        loadInterventions();
    }, []);

    const activeSites = sites.filter((site) => {
        const id = site.sectorId?._id || site.sectorId;

        return secteurs.some(
            (secteur) => secteur._id === id && secteur.isActive
        );
    });

    const selectedSite = sites.find(
        (site) => site._id === form.siteId
    );

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }))
    }

    const getFilters = () => {
        const filters = {};

        if (status) filters.status = status;
        if (sectorId) filters.sectorId = sectorId;

        return filters;
    }
    const handleFilter = (event) => {
        event.preventDefault();
        setError("");
        loadInterventions(getFilters());
    }

    const resetFilters = () => {
        setStatus("");
        setSectorId("");
        setError("");
        loadInterventions();
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");
        setSaving(true);

        try {
            await interventionService.createIntervention(form);

            setSuccess("Votre signalement a été enregistré.");
            setForm(emptyForm);
            setShowForm(false);

            resetFilters();
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setSaving(false);
        }
    }
    return (
        <main className="container">
            <div className="page-header">
                <div>
                    <h1>Mes interventions</h1>
                    <p>Consultez et suivez vos signalements.</p>
                </div>

                {!showForm && (
                    <button
                        className="primary"
                        onClick={() => {
                            setShowForm(true);
                            setError("");
                            setSuccess("");
                        }}
                    >
                        Nouveau signalement
                    </button>
                )}
            </div>

            {error && <p className="error" role="alert">{error}</p>}
            {success && <p className="success" role="status">{success}</p>}

            {showForm && (
                <section className="card">
                    <h2>Signaler une panne</h2>

                    <form onSubmit={handleSubmit}>
                        <div className="two-columns">
                            <div>
                                <label>Site concerné</label>

                                <select
                                    name="siteId"
                                    value={form.siteId}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">
                                        Choisir un site
                                    </option>

                                    {activeSites.map((site) => (
                                        <option
                                            key={site._id}
                                            value={site._id}
                                        >
                                            {site.name}
                                        </option>
                                    ))}
                                </select>

                                {activeSites.length === 0 && (
                                    <p className="info">
                                        Aucun site en secteur actif.
                                        {" "}
                                        <Link to="/client/sites">
                                            Gérer mes sites
                                        </Link>
                                    </p>
                                )}

                                <label>Titre du signalement</label>

                                <input
                                    name="title"
                                    value={form.title}
                                    onChange={handleChange}
                                    placeholder="Ex : Panne électrique"
                                    required
                                />

                                <label>Description</label>

                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="Décrivez le problème rencontré..."
                                    required
                                />
                            </div>

                            <div>
                                <label>Position du site</label>

                                {selectedSite ? (
                                    <Map
                                        location={selectedSite.location}
                                        positionLabel={selectedSite.name}
                                    />
                                ) : (
                                    <p className="empty-state">
                                        Sélectionnez un site pour afficher sa position.
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="actions">
                            <button
                                className="primary"
                                disabled={
                                    saving || activeSites.length === 0
                                }
                            >
                                {saving
                                    ? "Enregistrement..."
                                    : "Envoyer le signalement"}
                            </button>

                            <button
                                type="button"
                                className="secondary"
                                disabled={saving}
                                onClick={() => {
                                    setShowForm(false);
                                    setForm(emptyForm);
                                }}
                            >
                                Annuler
                            </button>
                        </div>
                    </form>
                </section>
            )}

            <section className="card">
                <div className="section-title">
                    <h2>Liste des interventions</h2>
                    <small>{interventions.length} résultat(s)</small>
                </div>

                <form className="filters" onSubmit={handleFilter}>
                    <div>
                        <label>Statut</label>

                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                        >
                            <option value="">Tous les statuts</option>

                            {Object.entries(statusLabels).map(
                                ([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                )
                            )}
                        </select>
                    </div>

                    <div>
                        <label>Secteur</label>

                        <select
                            value={sectorId}
                            onChange={(e) => setSectorId(e.target.value)}
                        >
                            <option value="">Tous les secteurs</option>

                            {secteurs.map((secteur) => (
                                <option
                                    key={secteur._id}
                                    value={secteur._id}
                                >
                                    {secteur.label}
                                    {!secteur.isActive && " (inactif)"}
                                </option>
                            ))}
                        </select>
                    </div>

                    <button disabled={loading}>Filtrer</button>

                    <button
                        type="button"
                        className="secondary"
                        onClick={resetFilters}
                        disabled={loading}
                    >
                        Réinitialiser
                    </button>
                </form>

                {loading ? (
                    <p>Chargement des interventions...</p>
                ) : interventions.length === 0 ? (
                    <p className="empty-state">
                        Aucune intervention trouvée.
                    </p>
                ) : (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Intervention</th>
                                    <th>Site</th>
                                    <th>Secteur</th>
                                    <th>Statut</th>
                                    <th>Date</th>
                                    <th></th>
                                </tr>
                            </thead>

                            <tbody>
                                {interventions.map((intervention) => (
                                    <tr key={intervention._id}>
                                        <td>
                                            <strong>
                                                {intervention.title}
                                            </strong>
                                        </td>

                                        <td>{intervention.siteId?.name}</td>

                                        <td>{intervention.sectorId?.label}</td>

                                        <td>
                                            <span className={`status ${intervention.status}`}>
                                                {statusLabels[intervention.status]}
                                            </span>
                                        </td>

                                        <td>
                                            {new Date(
                                                intervention.createdAt
                                            ).toLocaleDateString("fr-FR")}
                                        </td>

                                        <td>
                                            <Link to={`/interventions/${intervention._id}`}>
                                                Consulter
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {!loading && interventions.length > 0 && (
                <section className="card">
                    <h2>Localisation des interventions</h2>
                    <Map markers={interventions} />
                </section>
            )}
        </main>
    )
}