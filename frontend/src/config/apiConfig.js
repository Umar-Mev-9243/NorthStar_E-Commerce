const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const developmentFallback = import.meta.env.DEV
  ? "http://localhost:8000/api"
  : "";

const resolvedApiUrl = configuredApiUrl || developmentFallback;

if (!resolvedApiUrl) {
  throw new Error(
    "VITE_API_URL is required for production builds. Configure it in your deployment environment."
  );
}

export const API_BASE_URL = resolvedApiUrl.replace(/\/+$/, "");
export const GOOGLE_AUTH_URL = `${API_BASE_URL}/auth/google`;
