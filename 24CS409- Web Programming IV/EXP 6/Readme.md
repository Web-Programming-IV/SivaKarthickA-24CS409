# EXPERIMENT 06

## 1. Experiment Number
Experiment 06

## 2. Title
Connecting Frontend with Backend (Full-Stack Application)

## 3. Aim
To fully integrate the **React.js (Vite)** frontend with the **Express.js** backend and **MongoDB Atlas** database, enabling a complete end-to-end full-stack **Campus Lost and Found Portal** with environment-configurable API URLs, CORS allow-listing, HttpOnly cookie authentication, ownership enforcement, and full item editing.

## 4. Software Requirements
- **Node.js** (`v24.12.0`)
- **npm** (`11.6.2`; use `npm.cmd` on Windows PowerShell if needed)
- **Express.js** (`^4.21.2`) + `cors` + `cookie-parser`
- **Mongoose** (`^9.x`) + **MongoDB Atlas**
- **React.js** (`^19.0.0`) + **React Router DOM** + **Vite** (`^6.2.0`)
- **JWT (`jsonwebtoken`)** & **`bcryptjs`**

## 5. Technologies Used
- **Frontend:** React, React Router, Vite dev proxy (`/api` → `http://localhost:5000`), Fetch API (`credentials: "include"`), custom responsive CSS.
- **Backend:** Node.js, Express REST API, CORS with origin allow-list, JWT HttpOnly cookie authentication, centralized error handling.
- **Database:** MongoDB Atlas (`campusLostFound`).

## 6. Procedure / Implementation Details
1. **Configurable Frontend API Base URL:**
   - Updated `frontend/src/services/api.js` to read `import.meta.env.VITE_API_URL`, defaulting to `/api` in development so requests route seamlessly through Vite's proxy.
   - Added `frontend/.env.example` documenting `VITE_API_URL`.
2. **Development & Production CORS Configuration:**
   - Updated `backend/server.js` to parse comma-separated origins from `process.env.CLIENT_URL` alongside `http://localhost:5173` and `http://127.0.0.1:5173`, with `credentials: true` enabled so HttpOnly cookies are sent securely.
3. **Full End-to-End Item Edit Workflow:**
   - Enhanced `frontend/src/pages/ItemDetailsPage.jsx` so the item's owner can click **Edit Details**, modify title, category, date, location, description, or contact information with full validation (`validateItemForm`), save changes via `PUT /api/items/:id`, and see the updated document immediately reflected in the UI.
4. **End-to-End Full-Stack Verification:**
   - Verified the entire workflow through the Vite proxy (`http://localhost:5173/api`) connected to the live Express server (`5000`) and MongoDB Atlas (`campusLostFound`).

## 7. Important Code Explanations
- **`frontend/src/services/api.js`:** Uses `credentials: "include"` on every request so the browser automatically attaches the HttpOnly JWT cookie. Normalizes network failures and `5xx` responses into readable errors.
- **`backend/server.js`:** Allows requests without an `Origin` header (e.g., Postman, `curl`) and checks browser origins against the configured `allowedOrigins` list.
- **`frontend/src/pages/ItemDetailsPage.jsx`:** Checks `isOwner` (`item.createdBy === user.id`) before showing Edit, Status Update, and Delete controls, matching the backend's `403 Forbidden` enforcement.

## 8. Execution Steps
1. Terminal 1 — Start the Express backend:
   ```powershell
   cd backend
   npm.cmd start
   ```
2. Terminal 2 — Start the React Vite frontend:
   ```powershell
   cd frontend
   npm.cmd run dev
   ```
3. Open `http://localhost:5173` and test Register → Login → Report Lost/Found → Browse → View Details → Edit Details → Update Status → Delete → Logout.

## 9. Output & Actual Test Results

### Verified Frontend Build
`npm.cmd --prefix frontend run build` succeeded:
```
vite v6.4.6 building for production...
transforming...
✓ 61 modules transformed.
dist/index.html                   0.41 kB │ gzip:  0.28 kB
dist/assets/index-DJx8W40z.css   11.46 kB │ gzip:  2.85 kB
dist/assets/index-6p9TVDGl.js   298.73 kB │ gzip: 91.92 kB
✓ built in 3.25s
```

### Verified Full-Stack Proxy Integration (Vite `:5173` → Express `:5000` → MongoDB Atlas)
All 19 end-to-end assertions passed against `campusLostFound`, and temporary test records were cleaned up:
- `GET /`, `GET /lost`, `GET /found` → `200 OK`
- `GET /api/health` via proxy → `200 OK` (`database: "connected"`)
- Register A & Login A via proxy → `201` / `200` with HttpOnly cookie
- `GET /api/auth/me` → `200 OK` (returns active user)
- Unauthenticated `POST /api/items` → `401 Unauthorized`
- Create Lost & Found items → `201 Created`
- `GET /api/items?type=lost` & `?type=found` → `200 OK` (includes newly created items)
- `GET /api/items/:id` → `200 OK`
- Owner `PUT /api/items/:id` (edit title, location, status) → `200 OK`
- Non-owner `PUT` & `DELETE` → `403 Forbidden`
- Owner `DELETE /api/items/:id` → `200 OK`
- `POST /api/auth/logout` → `200 OK` (cookie cleared)

### Screenshots to Capture (`screenshots/` folder)
Save actual screenshots inside `24CS409- Web Programming IV/EXP 6/screenshots/`:
1. `01-home-connected-atlas.png` — Homepage showing live API & DB connected badge and recent reports.
2. `02-report-and-view-item.png` — Newly created item appearing in Lost/Found listings.
3. `03-edit-item-details.png` — Owner editing item details on `ItemDetailsPage`.
4. `04-updated-item-toast.png` — Updated item details with success toast notification.
5. `05-network-tab-proxy.png` — Browser DevTools Network tab showing `/api/items` returning `200 OK` with cookies.

## 10. Result
The **Campus Lost and Found Portal** React frontend and Express.js + MongoDB Atlas backend were successfully connected as a complete full-stack application with configurable API URLs, CORS protection, HttpOnly JWT cookie authentication, ownership-checked full CRUD editing, and verified end-to-end tests.

## 11. Date of Submission
DD/MM/YYYY
