import { useEffect, useState } from "react";
import * as siteService from "../../services/siteService";
import * as secteurService from "../../services/secteurService";
import * as interventionService from "../../services/interventionService";
import { getErrorMessage } from "../../services/api";
import Map from "../../components/Map";

const emptyForm = {
    name: "",
    address: "",
    sectorId: "",
    location: null
}
export default function Sites() {
    const [sites, setSites] = useState([]);
    const [secteurs, setSecteurs] = useState([]);
    const [interventions, setInterventions] = useState([]);

    const [form, setForm] = useState(emptyForm);
    const [editingSite, setEditingSite] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadData = async () => {
        setLoading(true)

        try {
            const [siteData, secteurData, interventionData] =
                await Promise.all([
                    siteService.getSites(),
                    secteurService.getSecteurs(),
                    interventionService.getInterventions()
                ])

            setSites(siteData);
            setSecteurs(secteurData);
            setInterventions(interventionData);
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    }
    useEffect(() => {
        loadData();
    }, [])
    const activeSecteurs = secteurs.filter(
        (secteur) => secteur.isActive
    );

    const isLocked = (siteId) => {
        return interventions.some(
            (intervention) =>
                (intervention.siteId?._id || intervention.siteId) === siteId
        )
    }
    const locked = editingSite && isLocked(editingSite._id);

    const handleChange = (event) => {
        const { name, value } = event.target

        setForm((previous) => ({
            ...previous,
            [name]: value
        }))
    }
    const handlePosition = (location) => {
        setForm((previous) => ({
            ...previous,
            location
        }))
    }
    const closeForm = () => {
        setForm(emptyForm);
        setEditingSite(null);
        setShowForm(false);
    }

    const handleCreate = () => {
        setError("");
        setSuccess("");
        setForm(emptyForm);
        setEditingSite(null);
        setShowForm(true);
    };

    const handleEdit = (site) => {
        setError("");
        setSuccess("");
        setEditingSite(site);

        setForm({
            name: site.name,
            address: site.address,
            sectorId: site.sectorId?._id || site.sectorId,
            location: site.location
        })
        setShowForm(true)
    }
    const handleSubmit = async (event) => {
        event.preventDefault()
        setError("")
        setSuccess("")
        if (!form.location) {
            setError("Sélectionnez la position du site sur la carte.")
            return
        }
        setSaving(true)
        try {
            if (editingSite) {
                const data = {
                    name: form.name,
                    address: form.address
                };

                if (!locked) {
                    const oldSectorId =
                        editingSite.sectorId?._id ||
                        editingSite.sectorId;

                    if (form.sectorId !== oldSectorId) {
                        data.sectorId = form.sectorId;
                    }

                    if (
                        JSON.stringify(form.location.coordinates) !==
                        JSON.stringify(editingSite.location.coordinates)
                    ) {
                        data.location = form.location;
                    }
                }

                await siteService.updateSite(editingSite._id, data);
                setSuccess("Le site a été modifié.")
            } else {
                await siteService.createSite(form)
                setSuccess("Le site a été créé.")
            }

            closeForm()
            await loadData()
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setSaving(false)
        }
    }
    return (
        <main className="container">
            <div className="page-header">
                <div>
                    <h1>Mes sites</h1>
                    <p>Gérez vos sites et leur localisation.</p>
                </div>

                {!showForm && (
                    <button
                        className="primary"
                        onClick={handleCreate}
                        disabled={loading}
                    >
                        Ajouter un site
                    </button>
                )}
            </div>

            {error && <p className="error" role="alert">{error}</p>}
            {success && <p className="success" role="status">{success}</p>}

            {loading && <p>Chargement des sites...</p>}

            {!loading && showForm && (
                <section className="card">
                    <h2>
                        {editingSite
                            ? "Modifier le site"
                            : "Nouveau site"}
                    </h2>

                    <form onSubmit={handleSubmit}>
                        <div className="two-columns">
                            <div>
                                <label>Nom du site</label>

                                <input
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Ex : Agence principale"
                                    required
                                />

                                <label>Adresse</label>

                                <input
                                    name="address"
                                    value={form.address}
                                    onChange={handleChange}
                                    placeholder="Adresse du site"
                                    required
                                />

                                <label>Secteur</label>

                                <select
                                    name="sectorId"
                                    value={form.sectorId}
                                    onChange={handleChange}
                                    disabled={Boolean(locked)}
                                    required
                                >
                                    <option value="">
                                        Choisir un secteur
                                    </option>

                                    {activeSecteurs.map((secteur) => (
                                        <option
                                            key={secteur._id}
                                            value={secteur._id}
                                        >
                                            {secteur.label}
                                        </option>
                                    ))}

                                    {editingSite && secteurs
                                        .filter((secteur) =>
                                            !secteur.isActive &&
                                            secteur._id === (
                                                editingSite.sectorId?._id ||
                                                editingSite.sectorId
                                            )
                                        )
                                        .map((secteur) => (
                                            <option
                                                key={secteur._id}
                                                value={secteur._id}
                                                disabled
                                            >
                                                {secteur.label} (inactif)
                                            </option>
                                        ))}
                                </select>

                                {locked && (
                                    <p className="info">
                                        Le secteur et la position ne sont
                                        plus modifiables après un signalement.
                                    </p>
                                )}
                            </div>

                            <div>
                                <label>Localisation du site</label>

                                {!locked && (
                                    <p className="muted">
                                        Cliquez sur la carte pour placer le site.
                                    </p>
                                )}

                                <Map
                                    location={form.location}
                                    onSelect={locked ? undefined : handlePosition}
                                />

                                {form.location && (
                                    <p className="coordinates">
                                        Longitude :
                                        {" "}
                                        {form.location.coordinates[0].toFixed(5)}
                                        {" | "}
                                        Latitude :
                                        {" "}
                                        {form.location.coordinates[1].toFixed(5)}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="actions">
                            <button
                                className="primary"
                                disabled={saving}
                            >
                                {saving
                                    ? "Enregistrement..."
                                    : "Enregistrer le site"}
                            </button>

                            <button
                                type="button"
                                className="secondary"
                                onClick={closeForm}
                                disabled={saving}
                            >
                                Annuler
                            </button>
                        </div>
                    </form>
                </section>
            )}

            {!loading && (
                <div className="two-columns">
                    <section className="card">
                        <div className="section-title">
                            <h2>Liste des sites</h2>
                            <small>{sites.length} site(s)</small>
                        </div>

                        {sites.length === 0 && (
                            <div className="empty-state">
                                <p>Aucun site enregistré.</p>
                                <p>Ajoutez un site pour signaler une panne.</p>
                            </div>
                        )}

                        {sites.map((site) => (
                            <article
                                key={site._id}
                                className="list-item"
                            >
                                <h3>{site.name}</h3>

                                <p className="muted">
                                    {site.address}
                                </p>

                                <p>
                                    Secteur : {site.sectorId?.label ||
                                        secteurs.find(
                                            (s) => s._id === site.sectorId
                                        )?.label || "—"}
                                </p>

                                {isLocked(site._id) && (
                                    <small>
                                        Secteur et position figés
                                    </small>
                                )}

                                <div className="actions">
                                    <button
                                        className="secondary"
                                        onClick={() => handleEdit(site)}
                                        disabled={saving}
                                    >
                                        Modifier
                                    </button>
                                </div>
                            </article>
                        ))}
                    </section>

                    <section className="card">
                        <h2>Localisation de mes sites</h2>
                        <Map markers={sites} />
                    </section>
                </div>
            )}
        </main>
    )
}