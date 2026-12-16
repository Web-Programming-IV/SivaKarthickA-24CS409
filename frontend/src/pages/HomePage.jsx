import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { checkHealth, getItems } from "../services/api.js";
import ItemCard from "../components/ItemCard.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

function HomePage() {
  const [health, setHealth] = useState({ state: "checking", data: null });
  const [recentItems, setRecentItems] = useState([]);
  const [counts, setCounts] = useState({ lost: 0, found: 0, total: 0 });
  const [loadingItems, setLoadingItems] = useState(true);
  const [itemsError, setItemsError] = useState("");

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const healthData = await checkHealth();
        setHealth({ state: "connected", data: healthData });
      } catch {
        setHealth({ state: "error", data: null });
      }

      setLoadingItems(true);
      setItemsError("");
      try {
        const result = await getItems();
        const items = result.data || [];
        setRecentItems(items.slice(0, 6));
        setCounts({
          total: items.length,
          lost: items.filter((item) => item.type === "lost").length,
          found: items.filter((item) => item.type === "found").length,
        });
      } catch (err) {
        setItemsError(
          err.message || "Unable to load recent items from the server."
        );
      } finally {
        setLoadingItems(false);
      }
    };

    loadHomeData();
  }, []);

  return (
    <div className="container main-content">
      <section className="hero">
        <p className="hero-eyebrow">Web Programming IV &bull; Campus Portal</p>
        <h1>Find what you lost. Return what you found.</h1>
        <p className="hero-subtitle">
          A centralized campus portal where students can report misplaced
          belongings, browse found items, and reunite items with their owners.
        </p>
        <div className="hero-actions">
          <Link to="/report" className="btn-primary">
            Report an Item
          </Link>
          <Link to="/lost" className="btn-outline">
            Browse Lost Items
          </Link>
          <Link to="/found" className="btn-outline">
            Browse Found Items
          </Link>
        </div>
      </section>

      <section className="stats-grid" aria-label="Portal summary">
        <article className="stat-card">
          <span className="stat-label">Total Reports</span>
          <strong className="stat-value">{loadingItems ? "—" : counts.total}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Lost Items</span>
          <strong className="stat-value stat-lost">
            {loadingItems ? "—" : counts.lost}
          </strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Found Items</span>
          <strong className="stat-value stat-found">
            {loadingItems ? "—" : counts.found}
          </strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">System Status</span>
          <div className="stat-status">
            {health.state === "checking" && (
              <StatusBadge label="Checking..." variant="status-claimed" />
            )}
            {health.state === "connected" && (
              <StatusBadge
                label={`API & DB: ${health.data?.database || "connected"}`}
                variant="found"
              />
            )}
            {health.state === "error" && (
              <StatusBadge label="API Disconnected" variant="lost" />
            )}
          </div>
        </article>
      </section>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Recently Reported Items</h2>
          <Link to="/lost" className="text-link">
            View all reports &rarr;
          </Link>
        </div>

        {loadingItems && <LoadingSpinner message="Loading recent reports..." />}

        {!loadingItems && itemsError && (
          <div className="alert alert-error" role="alert">
            {itemsError}
          </div>
        )}

        {!loadingItems && !itemsError && recentItems.length === 0 && (
          <EmptyState
            title="No items reported yet"
            description="Be the first to report a lost or found item on campus."
            actionLabel="Report an Item"
            actionTo="/report"
          />
        )}

        {!loadingItems && !itemsError && recentItems.length > 0 && (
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
