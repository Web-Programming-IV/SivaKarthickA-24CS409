import { useEffect, useState } from "react";
import { getItems } from "../services/api.js";
import { useSocket } from "../context/SocketContext.jsx";
import ItemCard from "../components/ItemCard.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import EmptyState from "../components/EmptyState.jsx";

const CATEGORIES = [
  "All",
  "Electronics",
  "ID Card / Documents",
  "Books & Notes",
  "Accessories",
  "Keys",
  "Bags & Wallets",
  "Clothing",
  "Other",
];

function ItemsCollectionPage({ type, title, subtitle, emptyTitle, emptyDesc }) {
  const { socket } = useSocket();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const label = type || "reported";

  useEffect(() => {
    let active = true;

    const loadItems = async () => {
      setLoading(true);
      setError("");
      try {
        const result = await getItems(type ? { type } : {});
        if (active) {
          setItems(result.data || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || `Failed to load ${label} items.`);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadItems();
    return () => {
      active = false;
    };
  }, [type, label]);

  // Real-time updates for this item list (all, lost, or found)
  useEffect(() => {
    if (!socket) return;

    const handleNewItem = (item) => {
      if (type && item.type !== type) return;
      setItems((prev) =>
        prev.some((existing) => existing._id === item._id)
          ? prev
          : [item, ...prev]
      );
    };

    const handleItemUpdated = (updated) => {
      setItems((prev) => {
        const exists = prev.some((item) => item._id === updated._id);
        if (type && updated.type !== type) {
          return exists ? prev.filter((item) => item._id !== updated._id) : prev;
        }
        return exists
          ? prev.map((item) => (item._id === updated._id ? updated : item))
          : [updated, ...prev];
      });
    };

    const handleItemDeleted = ({ id }) => {
      setItems((prev) => prev.filter((item) => item._id !== id));
    };

    socket.on("newItem", handleNewItem);
    socket.on("itemUpdated", handleItemUpdated);
    socket.on("itemDeleted", handleItemDeleted);

    return () => {
      socket.off("newItem", handleNewItem);
      socket.off("itemUpdated", handleItemUpdated);
      socket.off("itemDeleted", handleItemDeleted);
    };
  }, [socket, type]);

  const filteredItems = items.filter((item) => {
    const matchesCategory = category === "All" || item.category === category;
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.location.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="container main-content">
      <div className="page-header">
        <h1>{title}</h1>
        <p className="page-subtitle">{subtitle}</p>
      </div>

      <div className="filter-bar">
        <input
          type="search"
          className="input"
          placeholder={`Search ${label} items by title, description, or location...`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label={`Search ${label} items`}
        />
        <select
          className="input select-input"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat === "All" ? "All Categories" : cat}
            </option>
          ))}
        </select>
      </div>

      {loading && <LoadingSpinner message={`Loading ${label} items...`} />}

      {!loading && error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && filteredItems.length === 0 && (
        <EmptyState
          title={items.length === 0 ? emptyTitle : "No matching items"}
          description={
            items.length === 0
              ? emptyDesc
              : "Try clearing your search text or selecting a different category."
          }
          actionLabel={items.length === 0 ? "Report an Item" : undefined}
          actionTo={items.length === 0 ? "/report" : undefined}
        />
      )}

      {!loading && !error && filteredItems.length > 0 && (
        <>
          <p className="results-count">
            Showing {filteredItems.length} {label}{" "}
            {filteredItems.length === 1 ? "item" : "items"}
          </p>
          <div className="items-grid">
            {filteredItems.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default ItemsCollectionPage;
