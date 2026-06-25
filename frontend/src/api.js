const defaultApiUrl = import.meta.env.DEV ? "http://localhost:3001/api" : "/api";
const apiUrl = import.meta.env.VITE_API_URL ?? defaultApiUrl;

async function request(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.token ? { Authorization: `Bearer ${options.token}` } : {})
  };

  const response = await fetch(`${apiUrl}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  if (response.status === 204) {
    return null;
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(payload.message ?? "Erro ao comunicar com o servidor");
    error.status = response.status;
    throw error;
  }

  return payload;
}

export const api = {
  login: (credentials) =>
    request("/auth/login", {
      method: "POST",
      body: credentials
    }),

  listProducts: (token, thresholdDays) =>
    request(`/products?thresholdDays=${thresholdDays}`, {
      token
    }),

  createProduct: (token, product) =>
    request("/products", {
      method: "POST",
      token,
      body: product
    }),

  updateProduct: (token, id, product) =>
    request(`/products/${id}`, {
      method: "PUT",
      token,
      body: product
    }),

  deleteProduct: (token, id) =>
    request(`/products/${id}`, {
      method: "DELETE",
      token
    })
};
