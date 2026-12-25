
import { useEffect, useState } from "react";
import "./App.css";

import Header from "./components/Header";
import { getBrief, getLatestMarketDate } from "./services/api";
import StockCard from "./components/StockCard";
import Watchlist from "./components/Watchlist";


import type { BriefResponse } from "./types";

function App() {
  const [selectedDate, setSelectedDate] = useState("");
  const [dateLoading, setDateLoading] = useState(true);

  const [brief, setBrief] = useState<BriefResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [watchlistVersion, setWatchlistVersion] = useState(0);

  useEffect(() => {
    const fetchBrief = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getBrief(selectedDate) as BriefResponse;

        setBrief(data);
      } catch (error) {
        setBrief(null);
        setError(
          error instanceof Error
            ? error.message
            : "Unable to load market brief"
        );
      } finally {
        setLoading(false);
      }
    };

    if (selectedDate) {
      fetchBrief();
    }
  }, [selectedDate, watchlistVersion]);


  useEffect(() => {
    const fetchLatestDate = async () => {
      try {
        const latestDate = await getLatestMarketDate();
        setSelectedDate(latestDate);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Unable to fetch latest market date"
        );
      } finally {
        setDateLoading(false);
      }
    };

    fetchLatestDate();
  }, []);

  return (
    <div className="app-container">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">M</div>
          <h2>Morning Brief</h2>
        </div>

        <nav className="sidebar-nav">
          <a href="#" className="nav-item active">
            <span>▦</span>
            Dashboard
          </a>

          <a href="#" className="nav-item">
            <span>☆</span>
            Watchlist
          </a>
        </nav>

        <div className="sidebar-footer">
          <p>Mini Morning Brief</p>
          <span>Market insights, simplified.</span>
        </div>
      </aside>

      <main className="main-content">

        <Header
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
        />

        <Watchlist
          onWatchlistChange={() =>
            setWatchlistVersion(previous => previous + 1)
          }
        />

        <section className="dashboard-content">

          <div className="section-heading">
            <div>
              <h2>Today's Brief</h2>
              <p>Your watchlist at a glance</p>
            </div>
          </div>
          {(dateLoading || loading) && (
            <div className="loading-message">
              Loading your market brief...
            </div>
          )}

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {brief && !loading && (
            <>
              <div className="brief-summary">
                <p>Market data for: <strong>{brief.date}</strong></p>
                <p>Total stocks: <strong>{brief.stocks.length}</strong></p>
              </div>

              {brief.stocks.length > 0 ? (
                <div className="stock-grid">
                  {brief.stocks.map((stock) => (
                    <StockCard key={stock.symbol} stock={stock} />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <h3>Your watchlist is empty</h3>
                  <p>Add stocks to your watchlist to see your daily market brief.</p>
                </div>
              )}
            </>
          )}

        </section>

      </main>
    </div>
  );
}

export default App;
