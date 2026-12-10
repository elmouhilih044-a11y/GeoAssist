import { describe, it, expect, vi, beforeEach } from "vitest";
import { createSite, updateSite } from "../services/siteService.js";

import * as siteRepository from "../repositories/siteRepository.js";
import * as secteurRepository from "../repositories/secteurRepository.js";
import * as interventionRepository from "../repositories/interventionRepository.js";

vi.mock("../repositories/siteRepository.js", () => ({
    findOne: vi.fn(),
    create: vi.fn(),
    save: vi.fn()
}));

vi.mock("../repositories/secteurRepository.js", () => ({
    findById: vi.fn()
}));

vi.mock("../repositories/interventionRepository.js", () => ({
    exists: vi.fn()
}));

beforeEach(() => {
    vi.resetAllMocks();
});

describe("createSite", () => {

    const data = {
        name: "Agence Tanger",
        address: "Tanger",
        sectorId: "123",
        location: {
            type: "Point",
            coordinates: [-5.81, 35.76]
        }
    };

    it("refuse un secteur inactif", async () => {
        secteurRepository.findById.mockResolvedValue({
            isActive: false
        });

        await expect(
            createSite("456", data)
        ).rejects.toThrow("Secteur invalide ou inactif");
    });

    it("autorise la création dans un secteur actif", async () => {
        secteurRepository.findById.mockResolvedValue({
            isActive: true
        });

        siteRepository.create.mockResolvedValue({
            ...data,
            clientId: "456"
        });

        const result = await createSite("456", data);

        expect(result.name).toBe("Agence Tanger");

        expect(siteRepository.create).toHaveBeenCalledWith({
            ...data,
            clientId: "456"
        });
    });
});

describe("updateSite", () => {

    it("refuse un site introuvable", async () => {
        siteRepository.findOne.mockResolvedValue(null);

        await expect(
            updateSite("123", "456", {
                name: "Nouveau nom"
            })
        ).rejects.toThrow("Site introuvable");
    });

    it("refuse de modifier le secteur après un signalement", async () => {
        siteRepository.findOne.mockResolvedValue({
            _id: "123",
            clientId: "456"
        });

        interventionRepository.exists.mockResolvedValue({
            _id: "789"
        });

        await expect(
            updateSite("123", "456", {
                sectorId: "999"
            })
        ).rejects.toThrow("Le secteur et la localisation sont figés");
    });

    it("autorise la modification du nom", async () => {
        siteRepository.findOne.mockResolvedValue({
            _id: "123",
            clientId: "456",
            name: "Ancien nom"
        });

        siteRepository.save.mockImplementation(
            async (site) => site
        );

        const result = await updateSite(
            "123",
            "456",
            { name: "Nouveau nom" }
        );

        expect(result.name).toBe("Nouveau nom");
        expect(siteRepository.save).toHaveBeenCalled();
        expect(interventionRepository.exists).not.toHaveBeenCalled();
    });
});