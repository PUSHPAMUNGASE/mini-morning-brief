
export interface Instrument {
    id: number;
    symbol: string;
    name: string;
    sector: string;
}

export interface WatchlistStock extends Instrument {
    created_at: string;
}

export interface StockFlag {
    type: string;
    level: "Critical" | "Caution" | "Info";
    message: string;
}

export interface BriefStock {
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
}

export interface BriefResponse {
    date: string;
    stocks: BriefStock[];
}

export interface ApiMessage {
    message: string;
}
