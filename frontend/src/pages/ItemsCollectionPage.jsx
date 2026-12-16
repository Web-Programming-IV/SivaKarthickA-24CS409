import { useCallback, useEffect, useState } from "react";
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

const SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Newest First" },
  { value: "createdAt:asc", label: "Oldest First" },
  { value: "title:asc", label: "Title A–Z" },
  { value: "title:desc", label: "Title Z–A" },
  { value: "date:desc", label: "Item Date (Newest)" },
  { value: "date:asc", label: "Item Date (Oldest)" },
];

const PAGE_LIMIT = 6;

function ItemsCollectionPage({ type, title, subtitle, emptyTitle, emptyDesc }) {
  const { socket } = useSocket();
  const label = type || "reported";

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    limit: PAGE_LIMIT,
    totalItems: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Raw inputs vs debounced values for search & location
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [locationInput, setLocationInput] = useState("");
  const [debouncedLocation, setDebouncedLocation] = useState("");

  // Filter, sort & pagination state
  const [typeFilter, setTypeFilter] = useState(type || "");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortValue, setSortValue] = useState("createdAt:desc");
  const [page, setPage] = useState(1);
  const [refreshTick, setRefreshTick] = useState(0);

  // Sync fixed type prop when navigating between /items, /lost, and /found
  useEffect(() => {
    setTypeFilter(type || "");
    setPage(1);
  }, [type]);

  // Debounce keyword search (350ms) and reset to page 1
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Debounce location filter (350ms) and reset to page 1
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedLocation(locationInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [locationInput]);

  const fetchFilteredItems = useCallback(
    async (signal) => {
      setLoading(true);
      setError("");
      const [sortBy, sortOrder] = sortValue.split(":");

      try {
        const result = await getItems(
          {
            search: debouncedSearch,
            type: type || typeFilter,
            category: category === "All" ? "" : category,
            status,
            location: debouncedLocation,
            dateFrom,
            dateTo,
            sortBy,
            sortOrder,
            page,
            limit: PAGE_LIMIT,
          },
          { signal }
        );

        setItems(result.data || []);
        setPagination(
          result.pagination || {
            currentPage: page,
            limit: PAGE_LIMIT,
            totalItems: (result.data || []).length,
            totalPages: (result.data || []).length > 0 ? 1 : 0,
            hasNextPage: false,
            hasPreviousPage: false,
          }
        );
      } catch (err) {
        if (err?.name === "AbortError") return;
        setError(err.message || `Failed to load ${label} items.`);
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [
      debouncedSearch,
      type,
      typeFilter,
      category,
      status,
      debouncedLocation,
      dateFrom,
      dateTo,
      sortValue,
      page,
      label,
    ]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchFilteredItems(controller.signal);
    return () => controller.abort();
  }, [fetchFilteredItems, refreshTick]);

  // Keep search/filter/pagination synchronized when real-time Socket.IO events arrive
  useEffect(() => {
    if (!socket) return;

    const triggerRefresh = () => {
      setRefreshTick((tick) => tick + 1);
    };

    socket.on("newItem", triggerRefresh);
    socket.on("itemUpdated", triggerRefresh);
    socket.on("itemDeleted", triggerRefresh);

    return () => {
      socket.off("newItem", triggerRefresh);
      socket.off("itemUpdated", triggerRefresh);
      socket.off("itemDeleted", triggerRefresh);
    };
  }, [socket]);

  const hasActiveFilters = Boolean(
    searchInput ||
      locationInput ||
      (!type && typeFilter) ||
      category !== "All" ||
      status ||
      dateFrom ||
      dateTo ||
      sortValue !== "createdAt:desc"
  );

  const handleClearAll = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setLocationInput("");
    setDebouncedLocation("");
    if (!type) setTypeFilter("");
    setCategory("All");
    setStatus("");
    setDateFrom("");
    setDateTo("");
    setSortValue("createdAt:desc");
    setPage(1);
  };

  return (
    <div className="container main-content">
      <div className="page-header">
        <h1>{title}</h1>
        <p className="page-subtitle">{subtitle}</p>
      </div>

      <section className="query-panel" aria-label="Search and filter items">
        <div className="search-row">
          <div className="search-input-wrap">
            <input
              type="search"
              className="input"
              placeholder={`Search ${label} items by title, description, category, or location...`}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label={`Search ${label} items`}
            />
            {searchInput && (
              <button
                type="button"
                className="btn-outline btn-sm"
                onClick={() => {
                  setSearchInput("");
                  setDebouncedSearch("");
                  setPage(1);
                }}
              >
                Clear
              </button>
            )}
          </div>

          <select
            className="input select-sort"
            value={sortValue}
            onChange={(e) => {
              setSortValue(e.target.value);
              setPage(1);
            }}
            aria-label="Sort items"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                Sort: {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="filters-grid">
          {!type && (
            <select
              className="input"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by type"
            >
              <option value="">All Types (Lost &amp; Found)</option>
              <option value="lost">Lost Items Only</option>
              <option value="found">Found Items Only</option>
            </select>
          )}

          <select
            className="input"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "All" ? "All Categories" : cat}
              </option>
            ))}
          </select>

          <select
            className="input"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
          >
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="claimed">Claimed</option>
            <option value="returned">Returned</option>
          </select>

          <input
            type="text"
            className="input"
            placeholder="Filter by location (e.g., Library)"
            value={locationInput}
            onChange={(e) => setLocationInput(e.target.value)}
            aria-label="Filter by campus location"
          />

          <input
            type="date"
            className="input"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
            aria-label="Date from"
            title="From date"
          />

          <input
            type="date"
            className="input"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(1);
            }}
            aria-label="Date to"
            title="To date"
          />
        </div>

        {hasActiveFilters && (
          <div className="filter-actions">
            <button
              type="button"
              className="btn-outline btn-sm"
              onClick={handleClearAll}
            >
              Clear All Filters
            </button>
          </div>
        )}
      </section>

      {loading && <LoadingSpinner message={`Loading ${label} items...`} />}

      {!loading && error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <EmptyState
          title={hasActiveFilters ? "No matching items found" : emptyTitle}
          description={
            hasActiveFilters
              ? "No records matched your search or filter criteria. Try clearing or adjusting your filters."
              : emptyDesc
          }
          actionLabel={hasActiveFilters ? undefined : "Report an Item"}
          actionTo={hasActiveFilters ? undefined : "/report"}
        />
      )}

      {!loading && !error && items.length > 0 && (
        <>
          <div className="results-bar">
            <p className="results-count">
              Showing {items.length} of {pagination.totalItems} matching{" "}
              {pagination.totalItems === 1 ? "item" : "items"}
            </p>
            <p className="results-count">
              Page {pagination.currentPage} of {pagination.totalPages}
            </p>
          </div>

          <div className="items-grid">
            {items.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <nav className="pagination" aria-label="Items pagination">
              <button
                type="button"
                className="btn-outline btn-sm"
                disabled={!pagination.hasPreviousPage}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                &larr; Previous
              </button>
              <span className="pagination-info">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>
              <button
                type="button"
                className="btn-outline btn-sm"
                disabled={!pagination.hasNextPage}
                onClick={() => setPage((p) => p + 1)}
              >
                Next &rarr;
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}

export default ItemsCollectionPage;
