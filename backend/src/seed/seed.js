import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Secteur from "../models/Secteur.js";
import Site from "../models/Site.js";
import Intervention from "../models/Intervention.js";
import { ROLES, STATUS } from "../utils/constants.js";

const point = (longitude, latitude) => ({
  type: "Point",
  coordinates: [longitude, latitude],
});

const createIntervention = (
  site,
  title,
  status = STATUS.A_PRENDRE_EN_CHARGE,
  technician = null,
  duration = 0
) => {
  const hoursAgo = status === STATUS.TERMINEE ? 48 : 24;
  const createdAt = new Date(Date.now() - hoursAgo * 3600000);

  const history = [
    {
      status: STATUS.A_PRENDRE_EN_CHARGE,
      actorId: site.clientId,
      date: createdAt,
    },
  ];

  let closedAt = null;

  if (technician) {
    history.push({
      status: STATUS.AFFECTEE,
      actorId: technician._id,
      date: new Date(createdAt.getTime() + 5 * 60000),
    });
  }

  if (status === STATUS.EN_COURS || status === STATUS.TERMINEE) {
    history.push({
      status: STATUS.EN_COURS,
      actorId: technician._id,
      date: new Date(createdAt.getTime() + 10 * 60000),
    });
  }

  if (status === STATUS.TERMINEE) {
    closedAt = new Date(createdAt.getTime() + duration * 60000);

    history.push({
      status: STATUS.TERMINEE,
      actorId: technician._id,
      date: closedAt,
    });
  }

  return {
    title,
    description: title,
    clientId: site.clientId,
    siteId: site._id,
    sectorId: site.sectorId,
    location: site.location.toObject(),
    technicianId: technician ? technician._id : null,
    status,
    createdAt,
    closedAt,
    history,
  };
};

const run = async () => {
  if (!["development", "test"].includes(process.env.NODE_ENV)) {
    throw new Error("Seed réservé au développement et aux tests");
  }

  await connectDB();

  await Intervention.deleteMany();
  await Site.deleteMany();
  await User.deleteMany();
  await Secteur.deleteMany();

  const [casa, rabat, tanger] = await Secteur.create([
    { code: "CASA", label: "Casablanca" },
    { code: "RABAT", label: "Rabat" },
    { code: "TANGER", label: "Tanger" },
  ]);

  const [client1, client2, tech1, tech2] = await User.create([
    {
      name: "Client 1",
      email: "client1@test.com",
      password: "123456",
      role: ROLES.CLIENT,
    },
    {
      name: "Client 2",
      email: "client2@test.com",
      password: "123456",
      role: ROLES.CLIENT,
    },
    {
      name: "Technicien 1",
      email: "tech1@test.com",
      password: "123456",
      role: ROLES.TECHNICIEN,
      location: point(-7.5898, 33.5731),
      locationUpdatedAt: new Date(),
    },
    {
      name: "Technicien 2",
      email: "tech2@test.com",
      password: "123456",
      role: ROLES.TECHNICIEN,
      location: point(-6.8498, 34.0209),
      locationUpdatedAt: new Date(),
    },
  ]);

  const [site1, site2, site3, site4, site5, site6] = await Site.create([
    {
      name: "Bureau Central",
      address: "Centre-ville, Casablanca",
      clientId: client1._id,
      sectorId: casa._id,
      location: point(-7.5918, 33.5751),
    },
    {
      name: "Agence Maarif",
      address: "Maarif, Casablanca",
      clientId: client2._id,
      sectorId: casa._id,
      location: point(-7.631, 33.582),
    },
    {
      name: "Agence Ain Sebaa",
      address: "Ain Sebaa, Casablanca",
      clientId: client2._id,
      sectorId: casa._id,
      location: point(-7.535, 33.603),
    },
    {
      name: "Agence Agdal",
      address: "Agdal, Rabat",
      clientId: client1._id,
      sectorId: rabat._id,
      location: point(-6.8498, 33.998),
    },
    {
      name: "Bureau Hassan",
      address: "Hassan, Rabat",
      clientId: client2._id,
      sectorId: rabat._id,
      location: point(-6.829, 34.025),
    },
    {
      name: "Agence Tanger",
      address: "Centre-ville, Tanger",
      clientId: client1._id,
      sectorId: tanger._id,
      location: point(-5.8128, 35.7595),
    },
  ]);

  await Intervention.create([
    createIntervention(site1, "Panne réseau"),
    createIntervention(site2, "Panne électrique"),
    createIntervention(site2, "Imprimante bloquée"),
    createIntervention(site2, "Panne ordinateur"),
    createIntervention(site3, "Routeur défectueux"),
    createIntervention(site3, "Panne serveur"),
    createIntervention(site6, "Caméra hors service"),

    createIntervention(
      site5,
      "Maintenance informatique",
      STATUS.EN_COURS,
      tech2
    ),

    createIntervention(
      site1,
      "Réparation ordinateur",
      STATUS.TERMINEE,
      tech1,
      30
    ),

    createIntervention(
      site1,
      "Réparation imprimante",
      STATUS.TERMINEE,
      tech2,
      90
    ),
  ]);

  tanger.isActive = false;
  await tanger.save();

  console.log("Seed terminé avec succès");
};

run()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());