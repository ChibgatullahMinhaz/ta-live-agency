import axios, { type AxiosInstance } from "axios";
import nprogress from "nprogress";

const api: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
  withCredentials: true,
  timeout: 15000,
});

interface FailedRequest {
  resolve: (token: string | null) => void;
  reject: (error: unknown) => void;
}

let isRefreshing = false;
let failedQueue: FailedRequest[] = [];

const processQueue = (error: Error | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.request.use(
  (config) => {
    nprogress.start();
    return config;
  },
  (error) => {
    nprogress.done();
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    nprogress.done();
    return response;
  },
  async (error) => {
    nprogress.done();
    const originalRequest = error.config;

    const status = error.response ? error.response.status : (error.status || null);
    const backendResponseBody = error.response?.data;

    const isUnauthorized =
      status === 401 ||
      backendResponseBody?.statusCode === 401 ||
      backendResponseBody?.message?.toLowerCase().includes("access token missing");

    const bypassedUrls = ["/auth/login", "/auth/refresh-token"];
    const isBypassed = bypassedUrls.some((url) => originalRequest?.url?.includes(url));

    if (isUnauthorized && !isBypassed && originalRequest && !originalRequest._retry) {

      if (isRefreshing) {
        return new Promise<string | null>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers["Authorization"] = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      return new Promise((resolve, reject) => {
        api.get("/auth/refresh-token")
          .then(({ data }) => {
            const newSubToken = data?.accessToken || data?.data?.accessToken || data?.data?.token || data?.token;
            if (newSubToken) {
              api.defaults.headers.common["Authorization"] = `Bearer ${newSubToken}`;
              originalRequest.headers["Authorization"] = `Bearer ${newSubToken}`;

              processQueue(null, newSubToken);
              resolve(api(originalRequest));
            } else {
              console.error("🚨 Interceptor: Refresh success but no token found in body:", data);
              processQueue(new Error("Token missing from refresh response"), null);
              reject(error);
            }
          })
          .catch((refreshError) => {
            console.error("❌ Interceptor: Refresh token API completely failed!", refreshError);
            processQueue(refreshError, null);


            reject(refreshError);
          })
          .finally(() => {
            isRefreshing = false;
          });
      });
    }

    return Promise.reject(error);
  }
);

export default api;