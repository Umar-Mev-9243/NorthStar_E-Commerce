import axios from "axios";
import { getAccessToken, setAccessToken } from "../services/tokenService.js";
import { API_BASE_URL } from "../config/apiConfig.js";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

let refreshPromise = null;

api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const requestUrl = String(originalRequest?.url || "");
    const skipRefreshRoutes = [
      "/auth/login",
      "/auth/refresh-token",
      "/auth/forgot-password",
      "/auth/verify-otp",
      "/auth/reset-password",
    ];
    const shouldSkipRefresh = skipRefreshRoutes.some((route) =>
      requestUrl.includes(route)
    );

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      shouldSkipRefresh
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      // Concurrent 401 responses share one refresh request instead of
      // racing several refresh-token calls against the same cookie.
      if (!refreshPromise) {
        refreshPromise = api
          .post("/auth/refresh-token")
          .then((response) => {
            const newAccessToken = response.data.token;
            if (!newAccessToken) {
              throw new Error("The refresh endpoint did not return an access token.");
            }
            setAccessToken(newAccessToken);
            return newAccessToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newAccessToken = await refreshPromise;
      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return api.request(originalRequest);
    } catch (refreshError) {
      setAccessToken(null);
      return Promise.reject(refreshError);
    }
  }
);

export default api;
