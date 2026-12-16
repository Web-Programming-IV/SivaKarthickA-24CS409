const API_BASE = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

/**
 * Helper to parse JSON responses and throw structured errors on non-2xx status.
 * Uses credentials: "include" so HttpOnly JWT cookies are sent automatically.
 */
async function request(endpoint, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch (err) {
    if (err?.name === "AbortError") {
      throw err;
    }
    const networkError = new Error(
      "Unable to reach the server. Please check your connection and make sure the backend is running."
    );
    networkError.isNetworkError = true;
    throw networkError;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const fallbackMessage =
      response.status >= 500
        ? "A server error occurred. Please try again in a moment."
        : `Request failed with status ${response.status}`;

    const error = new Error(data?.message || fallbackMessage);
    error.status = response.status;
    error.errors = data?.errors || null;
    throw error;
  }

  return data;
}

// System health
export const checkHealth = () => request("/health");

// Auth endpoints
export const registerUser = (payload) =>
  request("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const loginUser = (payload) =>
  request("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const logoutUser = () =>
  request("/auth/logout", {
    method: "POST",
  });

export const getCurrentUser = () => request("/auth/me");

// Item endpoints
export const getItems = (params = {}, requestOptions = {}) => {
  const query = new URLSearchParams();
  const allowedParams = [
    "search",
    "type",
    "category",
    "status",
    "location",
    "dateFrom",
    "dateTo",
    "sortBy",
    "sortOrder",
    "page",
    "limit",
  ];

  for (const key of allowedParams) {
    const val = params[key];
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      query.set(key, String(val).trim());
    }
  }

  const qs = query.toString();
  return request(`/items${qs ? `?${qs}` : ""}`, requestOptions);
};

export const getItemStats = () => request("/items/stats");

export const getItemById = (id) => request(`/items/${id}`);

export const createItem = (payload) =>
  request("/items", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateItem = (id, payload) =>
  request(`/items/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

export const deleteItem = (id) =>
  request(`/items/${id}`, {
    method: "DELETE",
  });
