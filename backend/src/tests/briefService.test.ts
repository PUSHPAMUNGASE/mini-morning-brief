
import { describe, it, expect } from "vitest";

import {
    calculateDayChange,
    calculateVolumeRatio,
    calculate20DayHighLow,
    generateFlags,
    sortStocksBySeverity
} from "../services/briefService";

describe("calculateDayChange", () => {

    it("should calculate positive day change correctly", () => {
        const result = calculateDayChange(110, 100);

        expect(result).toBe(10);
    });

    it("should calculate negative day change correctly", () => {
        const result = calculateDayChange(90, 100);

        expect(result).toBe(-10);
    });

    it("should return null when previous close is zero", () => {
        const result = calculateDayChange(110, 0);

        expect(result).toBeNull();
    });

});






describe("calculateVolumeRatio", () => {

    it("should calculate volume ratio correctly", () => {
        const currentVolume = 2000;

        const previousVolumes = Array(20).fill(1000);

        const result = calculateVolumeRatio(
            currentVolume,
            previousVolumes
        );

        expect(result).toBe(2);
    });

    it("should return null when previous history is less than 20 days", () => {
        const currentVolume = 2000;

        const previousVolumes = Array(10).fill(1000);

        const result = calculateVolumeRatio(
            currentVolume,
            previousVolumes
        );

        expect(result).toBeNull();
    });

    it("should return null when average volume is zero", () => {
        const currentVolume = 2000;

        const previousVolumes = Array(20).fill(0);

        const result = calculateVolumeRatio(
            currentVolume,
            previousVolumes
        );

        expect(result).toBeNull();
    });

});



describe("calculate20DayHighLow", () => {

    it("should calculate the highest and lowest closing prices", () => {
        const previousCloses = [
            100, 105, 110, 95, 120,
            115, 108, 102, 98, 112,
            118, 90, 125, 107, 103,
            116, 99, 111, 104, 109
        ];

        const result = calculate20DayHighLow(previousCloses);

        expect(result).toEqual({
            high: 125,
            low: 90
        });
    });

    it("should return null when history is less than 20 days", () => {
        const previousCloses = [
            100, 105, 110, 95, 120
        ];

        const result = calculate20DayHighLow(previousCloses);

        expect(result).toBeNull();
    });

});


describe("generateFlags", () => {

    it("should generate a Critical flag for a 5% or higher move", () => {
        const result = generateFlags(5.5, 1, 100, 95, 80);

        expect(result).toContainEqual(
            expect.objectContaining({
                type: "LARGE_MOVE",
                level: "Critical"
            })
        );
    });

    it("should generate a Caution flag for a notable move", () => {
        const result = generateFlags(3, 1, 100, 110, 80);

        expect(result).toContainEqual(
            expect.objectContaining({
                type: "NOTABLE_MOVE",
                level: "Caution"
            })
        );
    });

    it("should generate a Volume Spike flag", () => {
        const result = generateFlags(1, 2.5, 100, 110, 80);

        expect(result).toContainEqual(
            expect.objectContaining({
                type: "VOLUME_SPIKE",
                level: "Caution"
            })
        );
    });

    it("should generate a New 20-Day High flag", () => {
        const result = generateFlags(1, 1, 120, 110, 80);

        expect(result).toContainEqual(
            expect.objectContaining({
                type: "NEW_20_DAY_HIGH",
                level: "Info"
            })
        );
    });

    it("should generate a New 20-Day Low flag", () => {
        const result = generateFlags(1, 1, 70, 110, 80);

        expect(result).toContainEqual(
            expect.objectContaining({
                type: "NEW_20_DAY_LOW",
                level: "Info"
            })
        );
    });

});


describe("sortStocksBySeverity", () => {

    it("should sort stocks by severity", () => {
        const stocks = [
            {
                symbol: "INFO",
                flags: [
                    { type: "NEW_HIGH", level: "Info" as const, message: "New high" }
                ],
                dayChange: 4
            },
            {
                symbol: "NORMAL",
                flags: [],
                dayChange: 1
            },
            {
                symbol: "CRITICAL",
                flags: [
                    { type: "LARGE_MOVE", level: "Critical" as const, message: "Large move" }
                ],
                dayChange: 5
            },
            {
                symbol: "CAUTION",
                flags: [
                    { type: "VOLUME_SPIKE", level: "Caution" as const, message: "Volume spike" }
                ],
                dayChange: 3
            }
        ];

        const result = sortStocksBySeverity(stocks);

        expect(result.map(stock => stock.symbol)).toEqual([
            "CRITICAL",
            "CAUTION",
            "INFO",
            "NORMAL"
        ]);
    });

    it("should sort by absolute percentage change within the same severity", () => {
        const stocks = [
            {
                symbol: "STOCK_A",
                flags: [
                    { type: "NOTABLE_MOVE", level: "Caution" as const, message: "Move" }
                ],
                dayChange: 2.5
            },
            {
                symbol: "STOCK_B",
                flags: [
                    { type: "NOTABLE_MOVE", level: "Caution" as const, message: "Move" }
                ],
                dayChange: -4
            }
        ];

        const result = sortStocksBySeverity(stocks);

        expect(result.map(stock => stock.symbol)).toEqual([
            "STOCK_B",
            "STOCK_A"
        ]);
    });

});


