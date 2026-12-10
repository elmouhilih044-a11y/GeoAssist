import { describe, it, expect, vi } from "vitest";
import { checkEligibility } from "../services/technicienService.js";
import * as interventionRepository from "../repositories/interventionRepository.js";

vi.mock("../repositories/interventionRepository.js", () => ({
    exists: vi.fn()
}));

describe("checkEligibility", () => {

    it("refuse un technicien indisponible", async () => {
        const technicien = {
            isAvailable: false
        };

        await expect(checkEligibility(technicien))
            .rejects.toThrow("Technicien indisponible");
    });

    it("refuse un technicien sans localisation", async () => {
        const technicien = {
            isAvailable: true
        };

        await expect(checkEligibility(technicien))
            .rejects.toThrow("Position géographique manquante");
    });

    it("refuse un technicien avec une mission active", async () => {
        interventionRepository.exists.mockResolvedValue({
            _id: "123"
        });

        const technicien = {
            _id: "456",
            isAvailable: true,
            location: {
                coordinates: [-5.81, 35.76]
            }
        };

        await expect(checkEligibility(technicien))
            .rejects.toThrow("Vous avez déjà une mission active");
    });

    it("accepte un technicien éligible", async () => {
        interventionRepository.exists.mockResolvedValue(null);

        const technicien = {
            _id: "456",
            isAvailable: true,
            location: {
                coordinates: [-5.81, 35.76]
            }
        };

        await expect(checkEligibility(technicien))
            .resolves.toBeUndefined();
    });

});