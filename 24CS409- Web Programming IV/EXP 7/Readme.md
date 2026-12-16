# EXPERIMENT 07

## 1. Experiment Number
Experiment 07

## 2. Title
Real-Time Web Application using WebSockets (Socket.IO)

## 3. Aim
To implement real-time, bidirectional communication in the **Campus Lost and Found Portal** using **WebSockets** and **Socket.IO**, so connected users automatically receive live item updates and toast notifications without manually refreshing the page.

## 4. Introduction

### What is WebSocket?
WebSocket is a persistent, full-duplex communication protocol over a single TCP connection. Unlike standard HTTP (request → response), WebSockets allow the server to **push updates instantly** to all connected clients as soon as an event occurs.

### Introduction to Socket.IO
Socket.IO is a library built on top of WebSockets (with automatic fallback) that provides:
- Event-based messaging (`emit` / `on`)
- Automatic reconnection handling
- Room-based private channels (`socket.join(...)`)
- Middleware support for handshake authentication

## 5. Software Requirements
- **Node.js** (`v24.12.0`)
- **Express.js** (`^4.21.2`)
- **Socket.IO** (`socket.io` on backend, `socket.io-client` on frontend)
- **Mongoose** + **MongoDB Atlas**
- **React.js** (`^19.0.0`) + **Vite** (`^6.2.0`)
- **JWT (`jsonwebtoken`)** for handshake authentication

## 6. Procedure
1. Install `socket.io` in `backend/` and `socket.io-client` in `frontend/`.
2. Create `backend/config/socket.js` to attach Socket.IO to the existing Express `http.Server`, parse `HttpOnly` JWT cookies during handshake, reject unauthenticated private room subscriptions (`subscribePrivate`), and export `emitItemEvent()` and `emitNotification()`.
3. Update `backend/server.js` to wrap Express inside `http.createServer(app)`, initialize Socket.IO, and report `websocket: "enabled"` in `GET /api/health`.
4. Update `backend/controllers/itemController.js` to emit `newItem`, `itemUpdated`, `itemDeleted`, and `notification` events strictly after successful MongoDB operations (using a public-safe `toPublicItem()` helper).
5. Update `frontend/vite.config.js` to proxy `/socket.io` with `ws: true` to `http://localhost:5000`.
6. Create `frontend/src/context/SocketContext.jsx` providing a single shared socket connection, automatic reconnection, and a single `notification` listener feeding the existing `NotificationContext` / `Toast` system.
7. Wrap `<App />` inside `<SocketProvider>` in `frontend/src/main.jsx`.
8. Subscribe to `newItem`, `itemUpdated`, and `itemDeleted` in `HomePage.jsx`, `ItemsCollectionPage.jsx`, and `ItemDetailsPage.jsx` with proper unmount cleanup (`socket.off(...)`) to avoid duplicate listeners.
9. Test two simultaneous Socket.IO clients (guest + authenticated), private room authorization, real-time CRUD broadcasts, disconnect/reconnect, and the frontend production build.

## 7. Backend & Frontend Event Reference

| Event Name | Direction | Payload | Purpose |
|---|---|---|---|
| `newItem` | Server → All clients | Public item object | Prepends newly reported lost/found item to live lists & updates stats |
| `itemUpdated` | Server → All clients | Updated public item | Syncs status/detail edits across connected listings and detail views |
| `itemDeleted` | Server → All clients | `{ id, type, title }` | Removes deleted items from connected listings and notifies detail viewers |
| `notification` | Server → All clients | `{ type, message, itemId, itemType, timestamp }` | Triggers toast notifications using `NotificationContext` |
| `subscribePrivate` | Client → Server | Ack callback | Joins `user:<id>` only if authenticated via valid JWT cookie; ignores client-supplied IDs |
| `authError` | Server → Client | `{ success: false, message }` | Returned when an unauthenticated socket attempts private subscription |

## 8. Security Considerations
- No passwords, JWT secrets, or tokens are ever emitted over Socket.IO.
- Public broadcasts pass through `toPublicItem()` so only public display fields are sent.
- Private room subscription validates the JWT cookie on the server (`socket.user.id`) and ignores any client-provided user ID.
- Unauthorized `subscribePrivate` attempts are rejected and return `authError`.

## 9. Testing & Actual Output

### Verified Frontend Build
`npm.cmd --prefix frontend run build` succeeded:
```
vite v6.4.6 building for production...
transforming...
✓ 91 modules transformed.
dist/index.html                   0.41 kB │ gzip:   0.28 kB
dist/assets/index-DTTq8GNk.css   11.71 kB │ gzip:   2.92 kB
dist/assets/index-CNP-qmdX.js   342.98 kB │ gzip: 105.68 kB
✓ built in 1.90s
```

### Verified Live Socket.IO Test Suite (2 Simultaneous Clients vs Express + Atlas)
All 12 automated Socket.IO assertions passed against `campusLostFound`, and temporary test records were cleaned up:
- `GET /api/health` reports `database: "connected"` and `websocket: "enabled"`
- User registered with `HttpOnly` cookie (`201`)
- Two Socket.IO sessions (guest + authenticated) connected simultaneously
- Guest `subscribePrivate` rejected (`unauthorized`)
- Authenticated `subscribePrivate` succeeded
- Guest received `newItem` + `notification` toast event for newly created **lost** item
- Guest received `newItem` event for newly created **found** item
- Guest received `itemUpdated` event when status changed to `"claimed"`
- Guest received `itemDeleted` event when item was deleted
- Guest socket disconnected and reconnected cleanly

> **Note:** Automated verification used two concurrent `socket.io-client` sessions against the live backend and Atlas cluster. Manual two-browser-tab testing should be performed when capturing your screenshots below.

### Screenshots to Capture (`screenshots/` folder)
Save actual screenshots inside `24CS409- Web Programming IV/EXP 7/screenshots/`:
1. `01-socket-connected-home.png` — Homepage showing **Live updates on** indicator.
2. `02-two-browser-sessions.png` — Two browser windows open side by side.
3. `03-new-lost-item-notification.png` — Real-time update and toast when a lost item is reported.
4. `04-new-found-item-notification.png` — Real-time update and toast when a found item is reported.
5. `05-status-updated-realtime.png` — Status change reflected instantly in the second browser window.
6. `06-toast-notification.png` — Close-up of a live Socket.IO toast notification.
7. `07-browser-console-socket.png` — DevTools Console showing `Socket.IO connected: <id>`.

## 10. Result
Real-time WebSocket communication using **Socket.IO** was successfully integrated into the existing **Campus Lost and Found Portal** Express server and React frontend. Connected clients now receive instant updates and toast notifications for new items, status changes, and deletions without manual refreshes, while preserving JWT cookie authentication and private-event authorization.

## 11. Date of Submission
DD/MM/YYYY
