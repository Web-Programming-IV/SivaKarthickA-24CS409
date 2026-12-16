import { useEffect, useState } from "react";
import { getItems } from "../services/api.js";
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
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  useEffect(() => {
    let active = true;

    const loadItems = async () => {
      setLoading(true);
      setError("");
      try {
        const result = await getItems({ type });
        if (active) {
          setItems(result.data || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || `Failed to load ${type} items.`);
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
  }, [type]);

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
          placeholder={`Search ${type} items by title, description, or location...`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label={`Search ${type} items`}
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

      {loading && <LoadingSpinner message={`Loading ${type} items...`} />}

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
            Showing {filteredItems.length} {type}{" "}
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
