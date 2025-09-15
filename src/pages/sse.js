import { tokenManager } from "../api/tokenManager.js";

export const ssePage = `
  <div x-data="ssePage()" class="p-4">
    <h1 class="text-xl font-bold mb-4">Live Feed (SSE)</h1>

    <ul class="list-disc pl-5">
      <template x-for="item in feed" :key="item.id">
        <li x-text="item.message"></li>
      </template>
    </ul>
  </div>
`;

window.ssePage = function () {
  let sse = null;

  return {
    feed: [],

    async init() {
      console.log("Connecting to SSE...");

      const token = await tokenManager.waitForToken();
      const url = `/api/sse?token=${encodeURIComponent(token)}`;

      sse = new EventSource(url);

      sse.onmessage = (event) => {
        const data = JSON.parse(event.data);
        this.feed.push(data);
      };

      sse.onerror = (err) => {
        console.error("SSE error:", err);
        // Optional: Close connection on error
        sse.close();
      };
    },

    // Optional manual cleanup if needed
    disconnect() {
      console.log("SSE page cleaned up");
      sse?.close();
    },
  };
};
