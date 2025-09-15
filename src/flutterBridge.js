import { tokenManager } from "./api/tokenManager.js";

// Called by tokenManager via setRefreshTrigger()
export function requestTokenRefreshFromFlutter() {
  if (window.TokenRefreshChannel) {
    window.TokenRefreshChannel.postMessage("refresh");
    console.log("Sent token refresh request to Flutter");
  } else {
    console.warn("TokenRefreshChannel not available");
  }
}

// example send message to flutter
export function sendMessageToFlutter(message) {
  if (window.FlutterChannel) {
    window.FlutterChannel.postMessage(message);
  }
}

// Flutter calls this
window.receiveJwtFromFlutter = function (token, expiresInSeconds = null) {
  console.log("Received JWT from Flutter:", token);
  tokenManager.onRefreshSuccess(token, expiresInSeconds);
};

// Flutter can optionally call this on refresh failure
window.refreshFailedFromFlutter = function () {
  console.error("JWT refresh failed");
  tokenManager.onRefreshFail();
};
