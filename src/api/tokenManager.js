let _resolve = null;
let _reject = null;
let proactiveRefreshTimer = null;
let refreshTrigger = null;
let tokenResolve;
let tokenReady = new Promise((resolve) => {
  tokenResolve = resolve;
});

function showLoading() {
  document.getElementById("auth-loading")?.style.setProperty("display", "flex");
}

function hideLoading() {
  document.getElementById("auth-loading")?.style.setProperty("display", "none");
}

export const tokenManager = {
  token: null,
  isRefreshing: false,
  refreshPromise: null,
  queue: [],
  tokenExpiry: null,

  waitForToken() {
    if (this.token) return Promise.resolve(this.token);
    return tokenReady;
  },

  setToken(newToken, expiresInSeconds = null) {
    console.log("Token updated");
    this.token = newToken;

    tokenResolve?.(newToken);

    if (expiresInSeconds) {
      this.tokenExpiry = Date.now() + expiresInSeconds * 1000;
      this._scheduleProactiveRefresh(expiresInSeconds);
    }
  },

  _scheduleProactiveRefresh(expiresInSeconds) {
    clearTimeout(proactiveRefreshTimer);

    const refreshInMs = (expiresInSeconds - 30) * 1000; // Refresh 30s before expiry
    console.log("Scheduling proactive refresh in", refreshInMs / 1000, "s");

    proactiveRefreshTimer = setTimeout(() => {
      if (this.isRefreshing) return;

      this.isRefreshing = true;
      if (refreshTrigger) refreshTrigger();

      this.refreshPromise = new Promise((resolve, reject) => {
        _resolve = resolve;
        _reject = reject;
      });
    }, refreshInMs);
  },

  setRefreshTrigger(triggerFn) {
    refreshTrigger = triggerFn;
  },

  async handle401(path, options, retryFn) {
    if (!this.isRefreshing) {
      console.log("Starting token refresh...");
      showLoading();
      this.isRefreshing = true;

      if (refreshTrigger) {
        refreshTrigger();
      } else {
        console.warn("No refresh trigger set in tokenManager");
      }

      this.refreshPromise = new Promise((resolve, reject) => {
        _resolve = resolve;
        _reject = reject;
      });
    }

    return new Promise((resolve, reject) => {
      this.queue.push({ retryFn, resolve, reject });
    });
  },

  onRefreshSuccess(newToken, expiresInSeconds) {
    hideLoading();
    this.setToken(newToken, expiresInSeconds);
    this.isRefreshing = false;
    _resolve?.();

    this.queue.forEach(({ retryFn, resolve, reject }) => {
      retryFn().then(resolve).catch(reject);
    });

    this._cleanup();
  },

  onRefreshFail() {
    hideLoading();
    this.isRefreshing = false;
    _reject?.("Refresh failed");

    this.queue.forEach(({ reject }) =>
      reject(new Error("Token refresh failed")),
    );

    this._cleanup();
  },

  _cleanup() {
    this.queue = [];
    this.refreshPromise = null;
    _resolve = null;
    _reject = null;
  },
};
