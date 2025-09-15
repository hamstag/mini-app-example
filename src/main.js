import page from "page";
import Alpine from "alpinejs";

import { homePage } from "./pages/home.js";
import { aboutPage } from "./pages/about.js";
import { profilePage } from "./pages/profile.js";
import { ssePage } from "./pages/sse.js";

import { tokenManager } from "./api/tokenManager.js";
import { requestTokenRefreshFromFlutter } from "./flutterBridge.js";

// Inject the refresh trigger
tokenManager.setRefreshTrigger(requestTokenRefreshFromFlutter);

let currentComponent = null;
// Set up router
function loadView(viewHTML) {
  const container = document.getElementById("router-view");
  container.innerHTML = viewHTML;

  Alpine.initTree(container);

  Alpine.nextTick(() => {
    const el = container.querySelector("[x-data]");
    if (el) {
      currentComponent = Alpine?.$data(el);
    }
  });
}

page("*", (ctx, next) => {
  if (currentComponent?.disconnect) {
    currentComponent.disconnect();
  }
  currentComponent = null;
  next();
});
page("/", () => loadView(homePage));
page("/about", () => loadView(aboutPage));
page("/profile", () => loadView(profilePage));
page("/sse", () => loadView(ssePage));
page();
