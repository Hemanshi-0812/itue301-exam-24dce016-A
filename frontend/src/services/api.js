const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

export const apiFetch = async (path, options = {}) => {
  const { token, ...fetchOptions } = options;
  const headers = new Headers(fetchOptions.headers || {});

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (fetchOptions.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...fetchOptions, headers });
  } catch (cause) {
    const error = new Error(cause.message || "Unable to connect to the server");
    error.status = 0;
    throw error;
  }

  let data;
  try {
    data = await response.json();
  } catch {
    const error = new Error("The server returned an invalid response");
    error.status = response.status;
    throw error;
  }

  if (!response.ok) {
    const error = new Error(data.message || "Request failed");
    error.status = response.status;
    throw error;
  }

  return data;
};
