
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const getInstruments = async () => {
    const response = await fetch(`${API_BASE_URL}/instruments`);

    if (!response.ok) {
        throw new Error("Unable to fetch instruments");
    }

    return response.json();
};

export const getWatchlist = async () => {
    const response = await fetch(`${API_BASE_URL}/watchlist`);

    if (!response.ok) {
        throw new Error("Unable to fetch watchlist");
    }

    return response.json();
};

export const addToWatchlist = async (symbol: string) => {
    const response = await fetch(`${API_BASE_URL}/watchlist`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ symbol })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to add stock");
    }

    return data;
};

export const removeFromWatchlist = async (symbol: string) => {
    const response = await fetch(
        `${API_BASE_URL}/watchlist/${encodeURIComponent(symbol)}`,
        {
            method: "DELETE"
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to remove stock");
    }

    return data;
};

export const getBrief = async (date: string) => {
    const response = await fetch(
        `${API_BASE_URL}/brief?date=${encodeURIComponent(date)}`
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to fetch brief");
    }

    return data;
};


export const getLatestMarketDate = async (): Promise<string> => {
    const response = await fetch(`${API_BASE_URL}/market/latest-date`);

    if (!response.ok) {
        throw new Error("Unable to fetch latest market date");
    }

    const data = await response.json();

    return data.latestDate;
};