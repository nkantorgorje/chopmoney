
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3001"
).replace(/\/$/, "");

const REQUEST_TIMEOUT = 10000;

export function getAuthToken() {
  return localStorage.getItem("token");
}

export function setAuthToken(token) {
  localStorage.setItem("token", token);
}

export function clearAuthToken() {
  localStorage.removeItem("token");
}

async function request(endpoint, options = {}) {
  const controller = new AbortController();

  const timeoutId = setTimeout(() => {
    controller.abort();
  }, REQUEST_TIMEOUT);

  const token = getAuthToken();

  const headers = {
    ...options.headers,
  };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal,
      body:
        options.body === undefined
          ? undefined
          : typeof options.body === "string"
            ? options.body
            : JSON.stringify(options.body),
    });

    let data = null;

    if (response.status !== 204) {
      const contentType = response.headers.get("content-type");

      data = contentType?.includes("application/json")
        ? await response.json()
        : await response.text();
    }

    if (!response.ok) {
      const isAuthEndpoint = /\/(login|register)\/?$/.test(
        endpoint.split("?")[0]
      );

      if (response.status === 401 && !isAuthEndpoint) {
        clearAuthToken();

        if (window.location.pathname !== "/login") {
          window.location.assign("/login");
        }
      }

      const message =
        data?.message ||
        data?.error ||
        `Request failed with status ${response.status}`;

      const error = new Error(message);
      error.status = response.status;
      error.data = data;

      throw error;
    }

    return data;
    } catch (error) {
  if (controller.signal.aborted) {
    throw new Error("Request timed out after 10 seconds.", {
      cause: error,
    });
  }

  throw error;
}
  finally {
    clearTimeout(timeoutId);
  }
}

export const api = {
  get: (endpoint) => request(endpoint),

  post: (endpoint, body) =>
    request(endpoint, { method: "POST", body }),

  put: (endpoint, body) =>
    request(endpoint, { method: "PUT", body }),

  patch: (endpoint, body) =>
    request(endpoint, { method: "PATCH", body }),

  delete: (endpoint) =>
    request(endpoint, { method: "DELETE" }),
};
