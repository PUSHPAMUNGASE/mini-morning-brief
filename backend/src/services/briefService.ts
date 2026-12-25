import { pool } from "../config/database";


export type StockFlag = {
    type: string;
    level: "Critical" | "Caution" | "Info";
    message: string;
};

export const getStockHistory = async (date: string) => {
    const result = await pool.query(
        `
        SELECT
            i.symbol,
            i.name,
            i.sector,
            sp.date,
            sp.open,
            sp.high,
            sp.low,
            sp.close,
            sp.volume
        FROM watchlist w
        JOIN instruments i
            ON w.instrument_id = i.id
        LEFT JOIN LATERAL (
            SELECT
                date::text AS date,
                open,
                high,
                low,
                close,
                volume
            FROM stock_prices
            WHERE instrument_id = i.id
              AND date <= $1
            ORDER BY date DESC
            LIMIT 21
        ) sp ON TRUE
        ORDER BY i.symbol, sp.date DESC
        `,
        [date]
    );

    return result.rows;
};


export const calculateDayChange = (
    currentClose: number,
    previousClose: number
): number | null => {

    if (previousClose === 0) {
        return null;
    }

    const change =
        ((currentClose - previousClose) / previousClose) * 100;

    return Number(change.toFixed(2));
};



export const calculateVolumeRatio = (
    currentVolume: number,
    previousVolumes: number[]
): number | null => {

    if (previousVolumes.length !== 20) {
        return null;
    }

    const totalVolume = previousVolumes.reduce(
        (total, volume) => total + volume,
        0
    );

    const averageVolume = totalVolume / 20;

    if (averageVolume === 0) {
        return null;
    }

    const ratio = currentVolume / averageVolume;

    return Number(ratio.toFixed(2));
};

export const calculate20DayHighLow = (
    previousCloses: number[]
) => {

    if (previousCloses.length !== 20) {
        return null;
    }

    const high = Math.max(...previousCloses);
    const low = Math.min(...previousCloses);

    return {
        high,
        low
    };
};


export const generateFlags = (
    dayChange: number,
    volumeRatio: number,
    currentClose: number,
    previousHigh: number,
    previousLow: number
): StockFlag[] => {

    const flags: StockFlag[] = [];

    const absoluteChange = Math.abs(dayChange);

    // Large move: Critical
    if (absoluteChange >= 5) {
        flags.push({
            type: "LARGE_MOVE",
            level: "Critical",
            message: `Stock moved by ${absoluteChange}%`
        });
    }

    // Notable move: Caution
    else if (absoluteChange >= 2) {
        flags.push({
            type: "NOTABLE_MOVE",
            level: "Caution",
            message: `Stock moved by ${absoluteChange}%`
        });
    }

    // Volume spike: Caution
    if (volumeRatio >= 2) {
        flags.push({
            type: "VOLUME_SPIKE",
            level: "Caution",
            message: `Volume is ${volumeRatio} times the 20-day average`
        });
    }

    // New 20-day high: Info
    if (currentClose > previousHigh) {
        flags.push({
            type: "NEW_20_DAY_HIGH",
            level: "Info",
            message: "Stock reached a new 20-day closing high"
        });
    }

    // New 20-day low: Info
    if (currentClose < previousLow) {
        flags.push({
            type: "NEW_20_DAY_LOW",
            level: "Info",
            message: "Stock reached a new 20-day closing low"
        });
    }

    return flags;
};


export const sortStocksBySeverity = <T extends {
    flags: StockFlag[];
    dayChange: number | null;
}>(stocks: T[]): T[] => {

    return [...stocks].sort((a, b) => {

        const getPriority = (flags: StockFlag[]) => {
            if (flags.some(flag => flag.level === "Critical")) return 3;
            if (flags.some(flag => flag.level === "Caution")) return 2;
            if (flags.some(flag => flag.level === "Info")) return 1;
            return 0;
        };

        const priorityDifference =
            getPriority(b.flags) - getPriority(a.flags);

        if (priorityDifference !== 0) {
            return priorityDifference;
        }

        return Math.abs(b.dayChange ?? 0) -
               Math.abs(a.dayChange ?? 0);
    });
};

export type BriefStock = {
    symbol: string;
    name: string;
    sector: string;
    status: "available" | "unavailable" | "insufficient_history";
    close: number | null;
    dayChange: number | null;
    volumeRatio: number | null;
    averageVolume: number | null;
    high20Day: number | null;
    low20Day: number | null;
    flags: StockFlag[];
    sentence: string;
};


export const generateBrief = async (date: string) => {

    // Check whether the selected date exists in the dataset
    const dateCheck = await pool.query(
        `SELECT EXISTS (
            SELECT 1 FROM stock_prices WHERE date = $1
        ) AS exists`,
        [date]
    );

    if (!dateCheck.rows[0].exists) {
        throw new Error("No stock data available for the selected date");
    }

    // Fetch history for all watchlist stocks
    const rows = await getStockHistory(date);

    const groupedStocks = new Map<string, any[]>();

    for (const row of rows) {
        if (!groupedStocks.has(row.symbol)) {
            groupedStocks.set(row.symbol, []);
        }

        groupedStocks.get(row.symbol)!.push(row);
    }

    const stocks: BriefStock[] = [];

    for (const [symbol, history] of groupedStocks) {

        const firstRecord = history[0];
  
        // Check whether the stock has data on the selected date
        if (
            !firstRecord.date ||
            String(firstRecord.date).slice(0, 10) !== date
        ) {
            stocks.push({
                symbol,
                name: firstRecord.name,
                sector: firstRecord.sector,
                status: "unavailable",
                close: null,
                dayChange: null,
                volumeRatio: null,
                averageVolume: null,
                high20Day: null,
                low20Day: null,
                flags: [],
                sentence: "No data available for this date."
            });

            continue;
        }

        // Current day + previous 20 trading days
        if (history.length < 21) {
            stocks.push({
                symbol,
                name: firstRecord.name,
                sector: firstRecord.sector,
                status: "insufficient_history",
                close: Number(firstRecord.close),
                dayChange: null,
                volumeRatio: null,
                averageVolume: null,
                high20Day: null,
                low20Day: null,
                flags: [],
                sentence: "Not enough history."
            });

            continue;
        }

        // Current day's values
        const currentClose = Number(history[0].close);
        const currentVolume = Number(history[0].volume);

        // Previous 20 trading days
        const previousRecords = history.slice(1);

        const previousClose = Number(previousRecords[0].close);

        const previousVolumes = previousRecords.map(
            record => Number(record.volume)
        );

        const previousCloses = previousRecords.map(
            record => Number(record.close)
        );

        // Calculations
        const dayChange = calculateDayChange(
            currentClose,
            previousClose
        );

        const volumeRatio = calculateVolumeRatio(
            currentVolume,
            previousVolumes
        );

        const highLow = calculate20DayHighLow(previousCloses);

        const averageVolume = previousVolumes.reduce(
            (total, volume) => total + volume,
            0
        ) / 20;

        // Generate flags only when all required calculations are valid
        const flags =
            dayChange !== null &&
            volumeRatio !== null &&
            highLow !== null
                ? generateFlags(
                    dayChange,
                    volumeRatio,
                    currentClose,
                    highLow.high,
                    highLow.low
                )
                : [];

        // Generate a factual sentence
        const sentence = dayChange === null
    ? `${symbol} closed at ₹${currentClose.toFixed(2)}.`
    : `${symbol} closed at ₹${currentClose.toFixed(2)}, ${
        dayChange >= 0 ? "up" : "down"
      } ${Math.abs(dayChange).toFixed(2)}%, with volume ${
        volumeRatio !== null
            ? `${volumeRatio} times its 20-day average`
            : "unavailable"
      }.`;


        stocks.push({
            symbol,
            name: firstRecord.name,
            sector: firstRecord.sector,
            status: "available",
            close: currentClose,
            dayChange,
            volumeRatio,
            averageVolume,
            high20Day: highLow?.high ?? null,
            low20Day: highLow?.low ?? null,
            flags,
            sentence
        });
    }

    return {
        date,
        stocks: sortStocksBySeverity(stocks)
    };
};