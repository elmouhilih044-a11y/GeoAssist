import { useState, useEffect } from "react"
import { getStatistiques } from "../../services/statistiqueService"
import { getErrorMessage } from "../../services/api"

export default function Statistiques() {
    const [statistiques, setStatistiques] = useState([])
    const [dateDebut, setDateDebut] = useState("")
    const [dateFin, setDateFin] = useState("")
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const loadStatistiques = async (filters = {}) => {
        setError("")
        setLoading(true)

        try {
            const data = await getStatistiques(filters);

            setStatistiques(data);
        } catch (error) {
            setError(getErrorMessage(error));
            setStatistiques([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadStatistiques();
    }, []);

    const handleSubmit = (event) => {
        event.preventDefault();

        if (
            (dateDebut && !dateFin) ||
            (!dateDebut && dateFin)
        ) {
            setError("Veuillez renseigner les deux dates.");
            return;
        }

        if (dateDebut && dateFin && dateDebut > dateFin) {
            setError("La date de fin doit être supérieure ou égale à la date de début.");
            return;
        }

        const filters = {};

        if (dateDebut && dateFin) {
            filters.dateDebut = dateDebut;
            filters.dateFin = dateFin;
        }

        loadStatistiques(filters);
    };

    const resetFilters = () => {
        setDateDebut("");
        setDateFin("");
        loadStatistiques();
    };

    const total = statistiques.reduce(
        (sum, secteur) => sum + secteur.total,
        0
    );

    const terminees = statistiques.reduce(
        (sum, secteur) => sum + secteur.terminees,
        0
    );

    return (
        <main className="container">

            <div className="page-header">
                <div>
                    <h1>Statistiques</h1>

                    <p>
                        Consultez vos indicateurs par secteur et par période.
                    </p>
                </div>
            </div>

            {error && (
                <p className="error" role="alert">
                    {error}
                </p>
            )}

            <section className="card">
                <h2>Période de consultation</h2>

                <form
                    className="filters"
                    onSubmit={handleSubmit}
                >
                    <div>
                        <label htmlFor="dateDebut">
                            Date de début
                        </label>

                        <input
                            id="dateDebut"
                            type="date"
                            value={dateDebut}
                            onChange={(e) => setDateDebut(e.target.value)}
                        />
                    </div>

                    <div>
                        <label htmlFor="dateFin">
                            Date de fin
                        </label>

                        <input
                            id="dateFin"
                            type="date"
                            value={dateFin}
                            min={dateDebut || undefined}
                            onChange={(e) => setDateFin(e.target.value)}
                        />
                    </div>

                    <button disabled={loading}>
                        {loading ? "Chargement..." : "Filtrer"}
                    </button>

                    <button
                        type="button"
                        className="secondary"
                        onClick={resetFilters}
                        disabled={loading}
                    >
                        Réinitialiser
                    </button>

                </form>

                <small>
                    Sans période sélectionnée, toutes vos interventions
                    sont prises en compte.
                </small>

            </section>

            {loading ? (
                <p>Chargement des statistiques...</p>
            ) : !error && (
                <>
                    <div className="stats-grid">

                        <div className="card stat">
                            <p>Total des interventions</p>
                            <h2>{total}</h2>
                        </div>

                        <div className="card stat">
                            <p>Interventions terminées</p>
                            <h2>{terminees}</h2>
                        </div>

                    </div>

                    <section className="card">
                        <div className="section-title">
                            <h2>Indicateurs par secteur</h2>

                            <small>
                                {statistiques.length} secteur(s)
                            </small>
                        </div>

                        {statistiques.length === 0 ? (
                            <div className="empty-state">
                                <p>
                                    Aucune intervention pour cette période.
                                </p>

                                <small>
                                    Essayez de modifier les dates sélectionnées.
                                </small>
                            </div>
                        ) : (
                            <div className="table-container">

                                <table>
                                    <thead>
                                        <tr>
                                            <th>Secteur</th>
                                            <th>État du secteur</th>
                                            <th>Total</th>
                                            <th>Terminées</th>
                                            <th>Délai moyen</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {statistiques.map((secteur) => (
                                            <tr key={secteur.sectorId}>
                                                <td>
                                                    <strong>
                                                        {secteur.label}
                                                    </strong>
                                                </td>

                                                <td>
                                                    <span className={`status ${secteur.isActive
                                                            ? "terminee"
                                                            : "a_prendre_en_charge"
                                                        }`}>
                                                        {secteur.isActive
                                                            ? "Actif"
                                                            : "Inactif"}
                                                    </span>
                                                </td>

                                                <td>
                                                    {secteur.total}
                                                </td>

                                                <td>
                                                    {secteur.terminees}
                                                </td>

                                                <td>
                                                    {secteur.delaiMoyenMinutes == null
                                                        ? "Non renseigné"
                                                        : `${secteur.delaiMoyenMinutes} min`}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>

                                </table>

                            </div>
                        )}

                    </section>
                </>
            )}

        </main>
    );
}