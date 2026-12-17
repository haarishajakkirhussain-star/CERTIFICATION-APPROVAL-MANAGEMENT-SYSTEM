
const configuredApiUrl = import.meta.env.VITE_API_URL;

const API_URL = (
  configuredApiUrl ||
  (import.meta.env.DEV ? "http://localhost:5000/api" : "")
).trim().replace(/\/+$/, "");

export async function api(path, { token, ...options } = {}) {
  if (!API_URL) {
    throw new Error(
      "API URL is missing. Configure VITE_API_URL in Vercel and redeploy."
    );
  }

  const endpoint = `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;

  let response;

  try {
    response = await fetch(endpoint, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {})
      }
    });
  } catch (error) {
    throw new Error(
      "Unable to connect to the server. Check the API URL and backend CORS settings."
    );
  }

  const data =
    response.status === 204
      ? {}
      : await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || `Request failed with status ${response.status}.`
    );
  }

  return data;
}
