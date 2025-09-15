sequenceDiagram
actor API as Your Backend
participant JS as Mini App (JS)
participant Flutter

JS->>API: GET /profile (w/ expired token)
API-->>JS: 401 Unauthorized

JS->>JS: isRefreshing = false
JS->>Flutter: TokenRefreshChannel.postMessage()
JS->>JS: isRefreshing = true, refreshPromise = new Promise()

note over JS: All other API calls now wait on refreshPromise

Flutter->>JS: receiveJwtFromFlutter('NEW_TOKEN')
JS->>JS: Resolve refreshPromise
JS->>API: Retry request with new token
