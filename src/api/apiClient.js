import { tokenManager } from "./tokenManager.js";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const apiClient = {
  async request(path, options = {}) {
    const token = await tokenManager.waitForToken();

    const url = `${BASE_URL}${path}`;

    const headers = {
      ...options.headers,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };

    const retryFn = () => apiClient.request(path, options);

    try {
      const res = await fetch(url, { ...options, headers });

      if (res.status === 401) {
        console.warn("401 Unauthorized, queuing request");
        return tokenManager.handle401(path, options, retryFn);
      }

      return res;
    } catch (err) {
      console.error("Network/API error:", err);
      throw err;
    }
  },

  get(path) {
    return this.request(path, { method: "GET" });
  },

  post(path, body = {}) {
    return this.request(path, {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
};
