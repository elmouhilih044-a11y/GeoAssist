import {
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";

import Sites from "./pages/client/Sites";
import Interventions from "./pages/client/Interventions";
import Statistiques from "./pages/client/Statistiques";

import Disponibilite from "./pages/technicien/Disponibilite";
import Recherche from "./pages/technicien/Recherche";
import Missions from "./pages/technicien/Missions";

import InterventionDetails from "./pages/InterventionDetails";

function Home() {
    const { user } = useAuth();

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return (
        <Navigate
            to={
                user.role === "client"
                    ? "/client/sites"
                    : "/technicien/disponibilite"
            }
            replace
        />
    );
}

export default function App() {
    return (
        <>
            <Navbar />

            <Routes>
                <Route path="/" element={<Home />} />

                <Route path="/login" element={<Login />} />

                <Route element={<ProtectedRoute role="client" />}>
                    <Route
                        path="/client/sites"
                        element={<Sites />}
                    />

                    <Route
                        path="/client/interventions"
                        element={<Interventions />}
                    />

                    <Route
                        path="/client/statistiques"
                        element={<Statistiques />}
                    />
                </Route>

                <Route element={<ProtectedRoute role="technicien" />}>
                    <Route
                        path="/technicien/disponibilite"
                        element={<Disponibilite />}
                    />

                    <Route
                        path="/technicien/recherche"
                        element={<Recherche />}
                    />

                    <Route
                        path="/technicien/missions"
                        element={<Missions />}
                    />
                </Route>

                <Route element={<ProtectedRoute />}>
                    <Route
                        path="/interventions/:id"
                        element={<InterventionDetails />}
                    />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </>
    );
}