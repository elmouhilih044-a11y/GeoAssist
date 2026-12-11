import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import * as interventionService from "../../services/interventionService";
import { getErrorMessage } from "../../services/api";
import Map from "../../components/Map";

const statusLabels = {
    affectee: "Affectée",
    en_cours: "En cours",
    terminee: "Terminée"
};

export default function Missions() {
    const [missions, setMissions] = useState([]);
    const [status, setStatus] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadMissions = async (selectedStatus = "") => {
        setLoading(true);
        setError("");

        try {
            const filters = {};

            if (selectedStatus) {
                filters.status = selectedStatus;
            }

            const data =
                await interventionService.getInterventions(filters);

            setMissions(data);
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMissions();
    }, []);

    const handleFilter = (event) => {
        const value = event.target.value;

        setStatus(value);
        loadMissions(value);
    };

    return (
        <main className="container">
            <div className="page-header">
                <div>
                    <h1>Mes missions</h1>
                    <p>Consultez et traitez vos interventions.</p>
                </div>

                <Link to="/technicien/recherche">
                    Rechercher une intervention
                </Link>
            </div>

            {error && <p className="error" role="alert">{error}</p>}

            <section className="card">
                <div className="section-title">
                    <h2>Liste des missions</h2>
                    <small>{missions.length} mission(s)</small>
                </div>

                <div className="filters">
                    <div>
                        <label>Statut</label>

                        <select
                            value={status}
                            onChange={handleFilter}
                            disabled={loading}
                        >
                            <option value="">
                                Toutes les missions
                            </option>

                            <option value="affectee">Affectées</option>
                            <option value="en_cours">En cours</option>
                            <option value="terminee">Terminées</option>
                        </select>
                    </div>
                </div>

                {loading ? (
                    <p>Chargement des missions...</p>
                ) : missions.length === 0 ? (
                    <div className="empty-state">
                        <p>Aucune mission trouvée.</p>

                        <Link to="/technicien/recherche">
                            Rechercher des interventions
                        </Link>
                    </div>
                ) : (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Intervention</th>
                                    <th>Site</th>
                                    <th>Adresse</th>
                                    <th>Statut</th>
                                    <th></th>
                                </tr>
                            </thead>

                            <tbody>
                                {missions.map((mission) => (
                                    <tr key={mission._id}>
                                        <td>
                                            <strong>{mission.title}</strong>
                                        </td>

                                        <td>{mission.siteId?.name}</td>

                                        <td>{mission.siteId?.address}</td>

                                        <td>
                                            <span className={`status ${mission.status}`}>
                                                {statusLabels[mission.status]}
                                            </span>
                                        </td>

                                        <td>
                                            <Link to={`/interventions/${mission._id}`}>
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

            {!loading && missions.length > 0 && (
                <section className="card">
                    <h2>Localisation de mes missions</h2>
                    <Map markers={missions} />
                </section>
            )}
        </main>
    );
}