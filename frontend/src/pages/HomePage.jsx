import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { checkHealth, getItems, getItemStats } from "../services/api.js";
import { useSocket } from "../context/SocketContext.jsx";
import ItemCard from "../components/ItemCard.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

function HomePage() {
  const { socket, isConnected } = useSocket();
  const [health, setHealth] = useState({ state: "checking", data: null });
  const [recentItems, setRecentItems] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    lost: 0,
    found: 0,
    resolved: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    setLoading(true);
    setError("");
    try {
      const [statsRes, itemsRes] = await Promise.all([
        getItemStats(),
        getItems(),
      ]);
      setStats(
        statsRes.data || { total: 0, lost: 0, found: 0, resolved: 0 }
      );
      setRecentItems((itemsRes.data || []).slice(0, 6));
    } catch (err) {
      setError(
        err.message || "Unable to load dashboard data from MongoDB."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadHealth = async () => {
      try {
        const healthData = await checkHealth();
        setHealth({ state: "connected", data: healthData });
      } catch {
        setHealth({ state: "error", data: null });
      }
    };

    loadHealth();
    fetchDashboardData();
  }, []);

  // Keep dashboard stats and recent items synchronized in real time
  useEffect(() => {
    if (!socket) return;

    const refresh = () => {
      fetchDashboardData();
    };

    socket.on("newItem", refresh);
    socket.on("itemUpdated", refresh);
    socket.on("itemDeleted", refresh);

    return () => {
      socket.off("newItem", refresh);
      socket.off("itemUpdated", refresh);
      socket.off("itemDeleted", refresh);
    };
  }, [socket]);

  return (
    <div className="container main-content">
      <section className="hero">
        <p className="hero-eyebrow">Web Programming IV &bull; Campus Portal</p>
        <h1>Find what you lost. Return what you found.</h1>
        <p className="hero-subtitle">
          A centralized campus portal powered by live MongoDB Atlas data where
          students report misplaced belongings and reunite items with their
          owners.
        </p>
        <div className="hero-actions">
          <Link to="/report" className="btn-primary">
            Report an Item
          </Link>
          <Link to="/items" className="btn-outline">
            All Items
          </Link>
          <Link to="/lost" className="btn-outline">
            Lost Items
          </Link>
          <Link to="/found" className="btn-outline">
            Found Items
          </Link>
        </div>

        <div className="system-bar" aria-live="polite">
          {health.state === "checking" && (
            <StatusBadge label="Checking API & DB..." variant="status-claimed" />
          )}
          {health.state === "connected" && (
            <StatusBadge
              label={`API & MongoDB: ${health.data?.database || "connected"}`}
              variant="found"
            />
          )}
          {health.state === "error" && (
            <StatusBadge label="API Disconnected" variant="lost" />
          )}
          <span
            className={`live-indicator ${isConnected ? "live-on" : "live-off"}`}
          >
            <span className="live-dot" aria-hidden="true" />
            {isConnected ? "Live updates on" : "Live reconnecting"}
          </span>
        </div>
      </section>

      <section className="stats-grid" aria-label="Database summary statistics">
        <article className="stat-card">
          <span className="stat-label">Total Reported</span>
          <strong className="stat-value">{loading ? "—" : stats.total}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Lost Items</span>
          <strong className="stat-value stat-lost">
            {loading ? "—" : stats.lost}
          </strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Found Items</span>
          <strong className="stat-value stat-found">
            {loading ? "—" : stats.found}
          </strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Resolved (Claimed / Returned)</span>
          <strong className="stat-value stat-resolved">
            {loading ? "—" : stats.resolved}
          </strong>
        </article>
      </section>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Recently Reported Items</h2>
          <Link to="/items" className="text-link">
            View all items &rarr;
          </Link>
        </div>

        {loading && <LoadingSpinner message="Loading live MongoDB records..." />}

        {!loading && error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {!loading && !error && recentItems.length === 0 && (
          <EmptyState
            title="No items reported yet"
            description="The database is currently empty. Be the first to report a lost or found item on campus."
            actionLabel="Report an Item"
            actionTo="/report"
          />
        )}

        {!loading && !error && recentItems.length > 0 && (
          <div className="items-grid">
            {recentItems.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default HomePage;
