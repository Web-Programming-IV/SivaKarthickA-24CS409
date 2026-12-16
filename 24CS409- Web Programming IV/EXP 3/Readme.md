# EXPERIMENT 03

## 1. Experiment Number
Experiment 03

## 2. Title
Building the Frontend with React

## 3. Aim
To design and build a clean, responsive **React.js** frontend for the **Campus Lost and Found Portal** using reusable components, client-side routing, loading and empty states, and live integration with the Express.js + MongoDB Atlas REST APIs.

## 4. Algorithm / Procedure
1. Install `react-router-dom` in `frontend/` for multi-page navigation.
2. Create an API service helper (`frontend/src/services/api.js`) centralizing calls to `/api/health` and `/api/items` (`GET`, `POST`, `PUT`, `DELETE`).
3. Build reusable UI components inside `frontend/src/components/`:
   - `Navbar.jsx` — Sticky header with active route links and responsive mobile toggle.
   - `Footer.jsx` — Clean campus portal footer.
   - `ItemCard.jsx` — Displays item badges, title, category, truncated description, location, date, and details link.
   - `StatusBadge.jsx` — Color-coded badge for item type (`lost`/`found`) and status (`open`/`claimed`/`returned`).
   - `LoadingSpinner.jsx` — Accessible loading state (`role="status"`).
   - `EmptyState.jsx` — Friendly empty state with optional call-to-action button.
4. Build page components inside `frontend/src/pages/`:
   - `HomePage.jsx` — Hero banner, quick actions, live summary stats, API/DB status badge, and recently reported items.
   - `ItemsCollectionPage.jsx` — Shared list view with live search and category filter.
   - `LostItemsPage.jsx` & `FoundItemsPage.jsx` — Filtered views for lost and found reports.
   - `ReportItemPage.jsx` — Form to submit a new lost or found item (`POST /api/items`).
   - `ItemDetailsPage.jsx` — Full details page with status update (`PUT /api/items/:id`) and delete confirmation (`DELETE /api/items/:id`).
5. Configure routes in `frontend/src/App.jsx` and wrap the app in `<BrowserRouter>` inside `frontend/src/main.jsx`.
6. Style the application with clean, mobile-first responsive CSS in `frontend/src/index.css` (CSS Grid, Flexbox, sticky navbar, media queries at `720px`).
7. Verify the production build (`npm.cmd run build`) and test live API integration through the Vite `/api` proxy.

## 5. Software Required
- **Node.js** (`v24.12.0`)
- **npm** (`11.6.2`; use `npm.cmd` on Windows PowerShell if needed)
- **React.js** (`^19.0.0`)
- **React Router DOM** (`^7.x`)
- **Vite** (`^6.2.0`)
- **CSS3** (custom responsive stylesheet)
- **Express.js + MongoDB Atlas Backend** (from Experiments 1 & 2)

## 6. Program / Important Source Code

### Frontend Structure (`frontend/src/`)
```
frontend/src/
├── components/
│   ├── EmptyState.jsx
│   ├── Footer.jsx
│   ├── ItemCard.jsx
│   ├── LoadingSpinner.jsx
│   ├── Navbar.jsx
│   └── StatusBadge.jsx
├── pages/
│   ├── FoundItemsPage.jsx
│   ├── HomePage.jsx
│   ├── ItemDetailsPage.jsx
│   ├── ItemsCollectionPage.jsx
│   ├── LostItemsPage.jsx
│   └── ReportItemPage.jsx
├── services/
│   └── api.js
├── App.jsx
├── index.css
└── main.jsx
```

### Client-Side Routes
| Path | Page Component | Purpose |
|---|---|---|
| `/` | `HomePage` | Hero, live summary counts, API/DB status, recent items |
| `/lost` | `LostItemsPage` | Browse, search, and filter lost items |
| `/found` | `FoundItemsPage` | Browse, search, and filter found items |
| `/report` | `ReportItemPage` | Submit a new lost or found item |
| `/items/:id` | `ItemDetailsPage` | View full item details, update status, or delete |

## 7. Execution Steps
1. Start the backend server in terminal 1:
   ```powershell
   cd backend
   npm.cmd start
   ```
2. Start the frontend dev server in terminal 2:
   ```powershell
   cd frontend
   npm.cmd install
   npm.cmd run dev
   ```
3. Open `http://localhost:5173` in a desktop or mobile viewport.
4. Optional production build check:
   ```powershell
   cd frontend
   npm.cmd run build
   ```

## 8. Output

### Verified Build Output
`npm.cmd --prefix frontend run build` succeeded:
```
vite v6.4.6 building for production...
transforming...
✓ 54 modules transformed.
dist/index.html                   0.41 kB │ gzip:  0.28 kB
dist/assets/index-CXinWakp.css    9.31 kB │ gzip:  2.36 kB
dist/assets/index-BXLIhr4A.js   280.37 kB │ gzip: 88.08 kB
✓ built in 1.86s
```

### Verified Vite Dev Server & Proxy Integration
With both `backend/server.js` (port `5000`) and Vite dev server (port `5173`) running:
- `GET http://localhost:5173/` → `HTTP 200` (HTML length 570)
- `GET http://localhost:5173/lost` → `HTTP 200` (HTML length 570)
- `GET http://localhost:5173/api/health` → `HTTP 200` (`"status": "OK"`, `"database": "connected"`)
- `GET http://localhost:5173/api/items` → `HTTP 200` (`"success": true`, `"count": 0`, `"data": []`)

### Screenshots to Capture (`screenshots/` folder)
After running both servers locally, capture actual screenshots and save them in `24CS409- Web Programming IV/EXP 3/screenshots/`:
1. `01-home-page.png` — Desktop homepage showing summary cards and API/DB connected badge.
2. `02-report-item-form.png` — Filled Report an Item form.
3. `03-lost-items-page.png` — Lost Items page displaying search bar, category filter, and item cards.
4. `04-found-items-empty-state.png` — Found Items page showing the empty state UI.
5. `05-item-details-page.png` — Item Details page with status buttons and delete button.
6. `06-mobile-responsive-view.png` — Browser DevTools mobile view showing the collapsible navigation menu and single-column layout.

## 9. Result
The responsive React frontend for the **Campus Lost and Found Portal** was built successfully with reusable components, client-side routing, search and category filtering, loading and empty states, and working integration with the Express.js + MongoDB Atlas backend APIs.

## 10. Date of Submission
DD/MM/YYYY
