
import { useEffect, useState } from "react";
import {
    getInstruments,
    getWatchlist,
    addToWatchlist,
    removeFromWatchlist
} from "../services/api";

import type { Instrument, WatchlistStock } from "../types";

interface WatchlistProps {
    onWatchlistChange: () => void;
}

function Watchlist({ onWatchlistChange }: WatchlistProps) {
    const [instruments, setInstruments] = useState<Instrument[]>([]);
    const [watchlist, setWatchlist] = useState<WatchlistStock[]>([]);
    const [selectedSymbol, setSelectedSymbol] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const loadWatchlist = async () => {
        try {
            const [allStocks, savedStocks] = await Promise.all([
                getInstruments(),
                getWatchlist()
            ]);

            setInstruments(allStocks);
            setWatchlist(savedStocks);
        } catch {
            setError("Unable to load watchlist");
        }
    };

    useEffect(() => {
        loadWatchlist();
    }, []);

    const availableStocks = instruments.filter(
        instrument =>
            !watchlist.some(stock => stock.symbol === instrument.symbol)
    );

    const handleAdd = async () => {
        if (!selectedSymbol) return;

        try {
            setLoading(true);
            setError("");

            await addToWatchlist(selectedSymbol);
            setSelectedSymbol("");

            await loadWatchlist();
            onWatchlistChange();
        } catch (error) {
            setError(
                error instanceof Error ? error.message : "Unable to add stock"
            );
        } finally {
            setLoading(false);
        }
    };

    const handleRemove = async (symbol: string) => {
        try {
            setError("");

            await removeFromWatchlist(symbol);
            await loadWatchlist();
            onWatchlistChange();
        } catch (error) {
            setError(
                error instanceof Error ? error.message : "Unable to remove stock"
            );
        }
    };

    return (
        <section className="watchlist-section">
            <div className="section-heading">
                <h2>My Watchlist</h2>
                <p>Manage the stocks you want to track.</p>
            </div>

            <div className="watchlist-add">
                <select
                    value={selectedSymbol}
                    onChange={event => setSelectedSymbol(event.target.value)}
                >
                    <option value="">Select a stock</option>
                    {availableStocks.map(stock => (
                        <option key={stock.symbol} value={stock.symbol}>
                            {stock.symbol} - {stock.name}
                        </option>
                    ))}
                </select>

                <button onClick={handleAdd} disabled={!selectedSymbol || loading}>
                    {loading ? "Adding..." : "Add Stock"}
                </button>
            </div>

            {error && <p className="error-message">{error}</p>}

            <div className="watchlist-items">
                {watchlist.map(stock => (
                    <div className="watchlist-item" key={stock.symbol}>
                        <div>
                            <strong>{stock.symbol}</strong>
                            <p>{stock.name}</p>
                        </div>

                        <button
                            className="remove-button"
                            onClick={() => handleRemove(stock.symbol)}
                        >
                            Remove
                        </button>
                    </div>
                ))}

                {watchlist.length === 0 && (
                    <p>Your watchlist is empty. Add your first stock.</p>
                )}
            </div>
        </section>
    );
}

export default Watchlist;
