# EXPERIMENT 08

## 1. Experiment Number
Experiment 08

## 2. Title
Integrating MongoDB with React for Data Display

## 3. Aim
To dynamically fetch and display real **MongoDB Atlas** records inside the **React.js** frontend through the **Express.js** REST API (never connecting React directly to MongoDB), complete with a live statistics dashboard, an **All Items** page, **Lost Items**, **Found Items**, **Item Details**, and real-time **Socket.IO** updates.

## 4. Introduction & System Architecture
React runs in the user's browser and must **never** hold MongoDB credentials or connect directly to the database. Instead, data flows securely through three layers:

```
React Frontend  ──(HTTP /api & WS /socket.io)──▶  Express.js API  ──(Mongoose)──▶  MongoDB Atlas
                ◀──────── JSON / Socket Events ──                  ◀── Documents ──
```

## 5. Software Requirements
- **Node.js** (`v24.12.0`)
- **Express.js** (`^4.21.2`)
- **Mongoose** (`^9.x`) + **MongoDB Atlas**
- **React.js** (`^19.0.0`) + **React Router DOM** + **Vite** (`^6.2.0`)
- **Socket.IO** (`socket.io` & `socket.io-client`)

## 6. Procedure
1. Add `getItemStats()` in `backend/controllers/itemController.js` using `Item.countDocuments()` to compute live database counts for `total`, `lost`, `found`, and `resolved` (`status` in `["claimed", "returned"]`).
2. Mount `GET /api/items/stats` **before** `/:id` in `backend/routes/itemRoutes.js`.
3. Add `getItemStats()` to `frontend/src/services/api.js`.
4. Extend `frontend/src/pages/ItemsCollectionPage.jsx` so `type` is optional (`undefined` fetches all items, `"lost"` fetches lost items, `"found"` fetches found items) and handles Socket.IO updates safely without duplicates.
5. Create `frontend/src/pages/AllItemsPage.jsx` and register `/items` in `frontend/src/App.jsx` and `frontend/src/components/Navbar.jsx`.
6. Update `frontend/src/pages/HomePage.jsx` to display the 4 live MongoDB dashboard statistic cards (**Total Reported**, **Lost Items**, **Found Items**, **Resolved**) plus the compact system status bar (API, MongoDB, Socket.IO), refreshing automatically on Socket.IO events.
7. Test against live MongoDB Atlas via the Vite dev proxy (`http://localhost:5173`) and verify the production build (`npm.cmd run build`).

## 7. API Endpoints Used
| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Verifies Express server, MongoDB connection, and Socket.IO status |
| `GET` | `/api/items/stats` | Returns `{ total, lost, found, resolved }` computed from MongoDB |
| `GET` | `/api/items` | Retrieves all items sorted newest-first |
| `GET` | `/api/items?type=lost` | Retrieves lost items only |
| `GET` | `/api/items?type=found` | Retrieves found items only |
| `GET` | `/api/items/:id` | Retrieves a single item document by ObjectId |

## 8. Testing & Actual Output

### Verified Frontend Build
`npm.cmd --prefix frontend run build` succeeded:
```
vite v6.4.6 building for production...
transforming...
✓ 92 modules transformed.
dist/index.html                   0.41 kB │ gzip:   0.28 kB
dist/assets/index-CarowxcF.css   11.90 kB │ gzip:   2.95 kB
dist/assets/index--htbNYtK.js   343.64 kB │ gzip: 105.80 kB
✓ built in 1.77s
```

### Verified Live MongoDB Integration Test Results (Vite `:5173` → Express `:5000` → Atlas)
All assertions passed against `campusLostFound`, and temporary test records were cleaned up:
- `GET /api/items/stats` baseline OK (`total=0`)
- Created 3 items (`1` lost, `2` found; `1` marked `returned`)
- `GET /api/items/stats` updated accurately: `total: 0 -> 3`, `lost: 0 -> 1`, `found: 0 -> 2`, `resolved: 0 -> 1`
- `GET /api/items`, `?type=lost`, `?type=found`, and `/:id` returned accurate Atlas records
- `GET /api/items/bad-id` returned `400 Bad Request`
- Deleting all 3 test records restored stats to baseline (`total=0`)
- `GET /items` returned `200 OK` (React SPA route)

### Screenshots to Capture (`screenshots/` folder)
Save actual screenshots inside `24CS409- Web Programming IV/EXP 8/screenshots/`:
1. `01-home-dashboard-stats.png` — Homepage showing Total, Lost, Found, and Resolved MongoDB counts.
2. `02-all-items-page.png` — `/items` page displaying all reported records from MongoDB Atlas.
3. `03-lost-items-page.png` — `/lost` page filtered to lost items.
4. `04-found-items-page.png` — `/found` page filtered to found items.
5. `05-item-details-page.png` — Single item details page loaded from MongoDB.
6. `06-empty-state.png` — Friendly empty state UI when no records exist.
7. `07-realtime-update.png` — Dashboard stats/list updating automatically via Socket.IO.
8. `08-network-api-stats.png` — DevTools Network tab showing `GET /api/items/stats` and `GET /api/items`.

## 9. Result
Real **MongoDB Atlas** records and live database statistics were successfully integrated into the **React.js** frontend through Express REST APIs and Mongoose, with loading states, empty states, error handling, an **All Items** page, and real-time **Socket.IO** synchronization.

## 10. Date of Submission
DD/MM/YYYY
