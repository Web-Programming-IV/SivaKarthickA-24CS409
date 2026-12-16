const API_BASE = "/api";

/**
 * Helper to parse JSON responses and throw structured errors on non-2xx status.
 * Uses credentials: "include" so HttpOnly JWT cookies are sent automatically.
 */
async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(
      data?.message || `Request failed with status ${response.status}`
    );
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
export const getItems = (params = {}) => {
  const query = new URLSearchParams();
  if (params.type) query.set("type", params.type);
  if (params.status) query.set("status", params.status);
  const qs = query.toString();
  return request(`/items${qs ? `?${qs}` : ""}`);
};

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
