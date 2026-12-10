import { describe, it, expect, vi, beforeEach } from "vitest";

import {
    takeCharge,
    updateStatus,
    addNote
} from "../services/interventionService.js";

import * as interventionRepository from "../repositories/interventionRepository.js";
import { ROLES, STATUS } from "../utils/constants.js";

vi.mock("../repositories/interventionRepository.js", () => ({
    exists: vi.fn(),
    findById: vi.fn(),
    findOne: vi.fn(),
    findOneAndUpdate: vi.fn()
}));

beforeEach(() => {
    vi.resetAllMocks();
});

describe("takeCharge", () => {

    it("autorise une prise en charge valide", async () => {
        const technicien = {
            _id: "456",
            role: ROLES.TECHNICIEN,
            isAvailable: true,
            location: {
                type: "Point",
                coordinates: [-7.5918, 33.5751]
            }
        };

        interventionRepository.exists.mockResolvedValue(null);

        interventionRepository.findById.mockResolvedValue({
            _id: "123",
            status: STATUS.A_PRENDRE_EN_CHARGE,
            technicianId: null
        });

        interventionRepository.findOneAndUpdate.mockResolvedValue({
            _id: "123",
            status: STATUS.AFFECTEE,
            technicianId: "456"
        });

        const result = await takeCharge("123", technicien, 10);

        expect(result.status).toBe(STATUS.AFFECTEE);
        expect(result.technicianId).toBe("456");

        expect(interventionRepository.findOneAndUpdate)
            .toHaveBeenCalledWith(
                {
                    _id: "123",
                    status: STATUS.A_PRENDRE_EN_CHARGE,
                    technicianId: null,
                    location: {
                        $geoWithin: {
                            $centerSphere: [
                                technicien.location.coordinates,
                                10 / 6378.1
                            ]
                        }
                    }
                },
                {
                    $set: {
                        technicianId: "456",
                        status: STATUS.AFFECTEE
                    },
                    $push: {
                        history: {
                            status: STATUS.AFFECTEE,
                            actorId: "456",
                            date: expect.any(Date)
                        }
                    }
                }
            );
    });
});

describe("updateStatus", () => {

    it("refuse une intervention inexistante", async () => {
        interventionRepository.findOne.mockResolvedValue(null);

        await expect(
            updateStatus("123", "456", STATUS.EN_COURS)
        ).rejects.toThrow("Intervention introuvable");
    });

    it("refuse une transition invalide", async () => {
        interventionRepository.findOne.mockResolvedValue({
            status: STATUS.AFFECTEE
        });

        await expect(
            updateStatus("123", "456", STATUS.TERMINEE)
        ).rejects.toThrow("Transition de statut invalide");
    });

    it("autorise le démarrage d'une intervention", async () => {
        interventionRepository.findOne.mockResolvedValue({
            status: STATUS.AFFECTEE
        });

        interventionRepository.findOneAndUpdate.mockResolvedValue({
            status: STATUS.EN_COURS
        });

        const result = await updateStatus(
            "123", "456", STATUS.EN_COURS
        );

        expect(result.status).toBe(STATUS.EN_COURS);

        expect(interventionRepository.findOneAndUpdate)
            .toHaveBeenCalledWith(
                {
                    _id: "123",
                    technicianId: "456",
                    status: STATUS.AFFECTEE
                },
                {
                    $set: { status: STATUS.EN_COURS },
                    $push: {
                        history: {
                            status: STATUS.EN_COURS,
                            actorId: "456",
                            date: expect.any(Date)
                        }
                    }
                }
            );
    });

    it("autorise la clôture d'une intervention", async () => {
        interventionRepository.findOne.mockResolvedValue({
            status: STATUS.EN_COURS
        });

        interventionRepository.findOneAndUpdate.mockResolvedValue({
            status: STATUS.TERMINEE
        });

        const result = await updateStatus(
            "123", "456", STATUS.TERMINEE
        );

        expect(result.status).toBe(STATUS.TERMINEE);

        expect(interventionRepository.findOneAndUpdate)
            .toHaveBeenCalledWith(
                {
                    _id: "123",
                    technicianId: "456",
                    status: STATUS.EN_COURS
                },
                {
                    $set: {
                        status: STATUS.TERMINEE,
                        closedAt: expect.any(Date)
                    },
                    $push: {
                        history: {
                            status: STATUS.TERMINEE,
                            actorId: "456",
                            date: expect.any(Date)
                        }
                    }
                }
            );
    });
});

describe("addNote", () => {

    const user = {
        _id: "456",
        role: ROLES.CLIENT
    };

    it("refuse une note après la clôture", async () => {
        interventionRepository.findOne.mockResolvedValue({
            status: STATUS.TERMINEE
        });

        await expect(
            addNote("123", user, "Une observation")
        ).rejects.toThrow(
            "Impossible d'ajouter une note après la clôture"
        );
    });

    it("autorise une note avant la clôture", async () => {
        interventionRepository.findOne.mockResolvedValue({
            status: STATUS.EN_COURS
        });

        interventionRepository.findOneAndUpdate.mockResolvedValue({
            notes: [{ text: "Une observation" }]
        });

        const result = await addNote(
            "123", user, "Une observation"
        );

        expect(result.notes).toHaveLength(1);
        expect(result.notes[0].text).toBe("Une observation");

        expect(interventionRepository.findOneAndUpdate)
            .toHaveBeenCalledWith(
                {
                    _id: "123",
                    clientId: "456",
                    status: { $ne: STATUS.TERMINEE }
                },
                {
                    $push: {
                        notes: {
                            text: "Une observation",
                            authorId: "456",
                            createdAt: expect.any(Date)
                        }
                    }
                }
            );
    });
});