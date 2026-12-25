
import { describe, it, expect } from "vitest";
import { generateBrief } from "../services/briefService";

describe("generateBrief integration", () => {

    it("should generate a brief for a valid market date", async () => {
        const result = await generateBrief("2026-12-17");

        expect(result.date).toBe("2026-12-17");
        expect(result.stocks.length).toBeGreaterThan(0);

        const alpha = result.stocks.find(
            stock => stock.symbol === "ALPHAENG"
        );

        expect(alpha).toBeDefined();
        expect(alpha?.status).toBe("available");
        expect(alpha?.close).toBe(1412.71);
        expect(alpha?.dayChange).toBe(3.2);
    });

    it("should mark a stock as insufficient history", async () => {
        const result = await generateBrief("2026-12-17");

        const horizon = result.stocks.find(
            stock => stock.symbol === "HORIZONAUTO"
        );

        expect(horizon?.status).toBe("insufficient_history");
    });

    it("should mark a stock unavailable when it has no data on the selected date", async () => {
        const result = await generateBrief("2026-09-21");

        const horizon = result.stocks.find(
            stock => stock.symbol === "HORIZONAUTO"
        );

        expect(horizon?.status).toBe("unavailable");
        expect(horizon?.close).toBeNull();
    });

    it("should reject a date with no market data", async () => {
        await expect(
            generateBrief("2026-12-20")
        ).rejects.toThrow(
            "No stock data available for the selected date"
        );
    });

});
