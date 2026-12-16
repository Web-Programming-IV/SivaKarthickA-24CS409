import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { checkHealth, getItems } from "../services/api.js";
import { useSocket } from "../context/SocketContext.jsx";
import ItemCard from "../components/ItemCard.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

function HomePage() {
  const { socket, isConnected } = useSocket();
  const [health, setHealth] = useState({ state: "checking", data: null });
  const [allItems, setAllItems] = useState([]);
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
        setAllItems(result.data || []);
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

  // Subscribe to real-time item updates via Socket.IO
  useEffect(() => {
    if (!socket) return;

    const handleNewItem = (item) => {
      setAllItems((prev) =>
        prev.some((existing) => existing._id === item._id)
          ? prev
          : [item, ...prev]
      );
    };

    const handleItemUpdated = (updated) => {
      setAllItems((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
    };

    const handleItemDeleted = ({ id }) => {
      setAllItems((prev) => prev.filter((item) => item._id !== id));
    };

    socket.on("newItem", handleNewItem);
    socket.on("itemUpdated", handleItemUpdated);
    socket.on("itemDeleted", handleItemDeleted);

    return () => {
      socket.off("newItem", handleNewItem);
      socket.off("itemUpdated", handleItemUpdated);
      socket.off("itemDeleted", handleItemDeleted);
    };
  }, [socket]);

  const recentItems = allItems.slice(0, 6);
  const counts = {
    total: allItems.length,
    lost: allItems.filter((item) => item.type === "lost").length,
    found: allItems.filter((item) => item.type === "found").length,
  };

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
            <span className={`live-indicator ${isConnected ? "live-on" : "live-off"}`}>
              <span className="live-dot" aria-hidden="true" />
              {isConnected ? "Live updates on" : "Live reconnecting"}
            </span>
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
