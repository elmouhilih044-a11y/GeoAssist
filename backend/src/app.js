import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import secteurRoutes from "./routes/secteurRoutes.js";
import siteRoutes from "./routes/siteRoutes.js";
import interventionRoutes from "./routes/interventionRoutes.js";
import technicienRoutes from "./routes/technicienRoutes.js";
import statistiqueRoutes from "./routes/statistiqueRoutes.js";
import { notFound, errorHandler } from "./middlewares/errorHandler.js"
import swaggerUi from "swagger-ui-express"
import swaggerSpec from "./config/swagger.js"

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/secteurs", secteurRoutes);
app.use("/api/sites", siteRoutes);
app.use("/api/interventions", interventionRoutes);
app.use("/api/techniciens", technicienRoutes);
app.use("/api/statistiques", statistiqueRoutes)

app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec)
);

app.use(notFound);
app.use(errorHandler);

export default app;