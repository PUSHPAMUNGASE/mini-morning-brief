
import type { BriefStock } from "../types";

interface StockCardProps {
    stock: BriefStock;
}

function StockCard({ stock }: StockCardProps) {
    return (
        <div className="stock-card">
            <div className="stock-card-header">
                <div>
                    <h3>{stock.name}</h3>
                    <p>{stock.symbol} · {stock.sector}</p>
                </div>

                <span className={`stock-status ${stock.status}`}>
                    {stock.status === "available"
                        ? "Available"
                        : stock.status === "unavailable"
                        ? "Unavailable"
                        : "Not enough history"}
                </span>
            </div>

            {stock.status === "available" ? (
                <>
                    <div className="stock-price">
                        <h2>₹{stock.close?.toFixed(2)}</h2>

                        <span className={
                            (stock.dayChange ?? 0) >= 0
                                ? "positive"
                                : "negative"
                        }>
                            {(stock.dayChange ?? 0) >= 0 ? "+" : ""}
                            {stock.dayChange?.toFixed(2)}%
                        </span>
                    </div>

                    <div className="stock-metrics">
                        <div>
                            <span>Volume Ratio</span>
                            <strong>{stock.volumeRatio}x</strong>
                        </div>

                        <div>
                            <span>20-Day High</span>
                            <strong>₹{stock.high20Day}</strong>
                        </div>

                        <div>
                            <span>20-Day Low</span>
                            <strong>₹{stock.low20Day}</strong>
                        </div>
                    </div>
                </>
            ) : (
                <p className="stock-unavailable">
                    {stock.status === "unavailable"
                        ? "No trading data available for this date."
                        : "This stock does not have 20 previous trading days of history."}
                </p>
            )}

            <div className="stock-flags">
                {stock.flags.map((flag, index) => (
                    <span
                        key={`${flag.type}-${index}`}
                        className={`flag ${flag.level.toLowerCase()}`}
                    >
                        {flag.message}
                    </span>
                ))}
            </div>

            <p className="stock-sentence">{stock.sentence}</p>
        </div>
    );
}

export default StockCard;
