# EXPERIMENT 09

## 1. Experiment Number and Title
**Experiment 09:** Advanced Data Operations with MongoDB

## 2. Aim
To implement server-side **keyword search**, **multi-field filtering**, **sorting**, **pagination**, and **MongoDB indexing** in the Express.js + Mongoose backend of the **Campus Lost and Found Portal**, and integrate them seamlessly into the React frontend.

## 3. Introduction
Instead of loading every database document into the browser and filtering in JavaScript, real-world MERN applications perform searching, filtering, sorting, and pagination **inside MongoDB**. This keeps network payloads small, ensures consistent results across pages, and scales cleanly as campus reports grow.

## 4. Software Requirements
- **Node.js** (`v24.12.0`)
- **Express.js** (`^4.21.2`)
- **Mongoose** (`^9.x`) + **MongoDB Atlas**
- **React.js** (`^19.0.0`) + **React Router DOM** + **Vite** (`^6.2.0`)

## 5. MongoDB Advanced Operations Used
- **Query Operators:** `$or`, `$regex` (with `$options: "i"` and regex escaping), `$gte`, `$lte`
- **Cursor Methods:** `.sort(...)`, `.skip(...)`, `.limit(...)`
- **Counting:** `Item.countDocuments(filter)` before pagination so `totalItems` and `totalPages` are accurate
- **Indexes:** Compound, single-field, and text indexes defined on `Item` schema

## 6. Search Implementation
`GET /api/items?search=<keyword>`
- Trims whitespace and rejects queries longer than `100` characters (`400 Bad Request`).
- Escapes special regular-expression characters (`escapeRegex`) to prevent unsafe regex queries.
- Matches case-insensitively across `title`, `description`, `category`, and `location` using `$or`.

## 7. Multiple-Field Filtering
Supported query parameters (all combinable in one request):
- `type` — `"lost"` or `"found"` (validated)
- `category` — whitelisted against the `Item` schema enum
- `status` — `"open"`, `"claimed"`, or `"returned"` (validated)
- `location` — escaped case-insensitive substring match
- `dateFrom`, `dateTo` — `YYYY-MM-DD` date range (`$gte` start of day UTC to `$lte` end of day UTC; rejects invalid dates or `dateFrom > dateTo` with `400`)

## 8. Sorting Implementation
Supported query parameters:
- `sortBy` — whitelisted fields: `createdAt` (default), `title`, `category`, `date`
- `sortOrder` — `"desc"` (default, newest first) or `"asc"`
- Includes a stable secondary sort (`_id` / `createdAt`) so pagination order never shifts between pages.

## 9. Pagination Implementation
Supported query parameters:
- `page` — positive integer (default `1`)
- `limit` — positive integer (default `10`, capped at `MAX_LIMIT = 50`)
- Uses `.skip((currentPage - 1) * limit).limit(limit)` and returns structured metadata:
  ```json
  {
    "success": true,
    "count": 2,
    "data": [],
    "pagination": {
      "currentPage": 1,
      "limit": 2,
      "totalItems": 5,
      "totalPages": 3,
      "hasNextPage": true,
      "hasPreviousPage": false
    }
  }
  ```

## 10. MongoDB Indexing
Defined in `backend/models/Item.js`:
1. `{ type: 1, status: 1, createdAt: -1 }` — Accelerates the most common filtered views (`/lost`, `/found`, status filters) sorted newest-first.
2. `{ category: 1, createdAt: -1 }` — Accelerates category-filtered queries sorted by creation date.
3. `{ date: -1 }` — Accelerates `dateFrom` / `dateTo` range queries and item-date sorting.
4. `{ title: "text", description: "text", category: "text", location: "text" }` — Text index covering searchable fields.

Verified via `Item.collection.indexes()` and `explain("executionStats")` on `{ type: "lost", status: "open" }.sort({ createdAt: -1 })`:
- `winningPlan.stage`: `FETCH` (backed by index scan on `type_1_status_1_createdAt_-1`, `executionTimeMillis: 0`).

## 11. React Frontend Integration
- **`frontend/src/services/api.js`:** Builds URL query parameters from active filters/sort/page and forwards `AbortController.signal` so stale in-flight requests are aborted cleanly.
- **`frontend/src/pages/ItemsCollectionPage.jsx`:** Adds debounced (`350ms`) search and location inputs, type/category/status/date-range filters, sorting dropdown, **Clear** / **Clear All Filters** buttons, pagination controls (**Previous** / **Next**), automatic reset to page `1` when filters change, and Socket.IO refresh sync.

## 12. API Examples
- Search + Filter + Sort + Pagination:
  `GET /api/items?search=laptop&type=lost&category=Electronics&status=open&sortBy=createdAt&sortOrder=desc&page=1&limit=10`
- Date Range + Location:
  `GET /api/items?type=found&location=Library&dateFrom=2026-12-01&dateTo=2026-12-16`

## 13. Testing and Actual Output

### Verified Frontend Build
`npm.cmd --prefix frontend run build` succeeded with `0` errors.

### Verified Live MongoDB Atlas Query & Index Test Results
All assertions passed against `campusLostFound`, and temporary test records were cleaned up:
- Case-insensitive search by `title` (`wallet`) and `description` (`BUS PASS`) ✅
- Combined `type=lost&category=Electronics&status=open&location=Lab 1` filter ✅
- Date range filter (`dateFrom=2026-12-10&dateTo=2026-12-13`) ✅
- Sorting by `title` (`asc`) and `createdAt` (`asc` oldest first) ✅
- Pagination page 1 (`totalItems: 5`, `totalPages: 3`, `hasNextPage: true`, `hasPreviousPage: false`) and page 2 (`hasNextPage: true`, `hasPreviousPage: true`) ✅
- Maximum limit enforcement (`limit=200` capped at `50`) ✅
- Empty search results (`data: []`, `totalItems: 0`) ✅
- Invalid query rejections (`page=0`, `limit=-5`, `type=invalid`, `dateFrom=not-a-date`, `sortBy=password`) → `400 Bad Request` ✅
- MongoDB indexes verified (`5` indexes present, `explain("executionStats")` stage `FETCH` in `0 ms`) ✅

### Screenshots to Capture (`screenshots/` folder)
Save actual screenshots inside `24CS409- Web Programming IV/EXP 9/screenshots/`:
1. `01-search-results.png` — Keyword search results in the React UI.
2. `02-multiple-filters.png` — Multiple filters (type, category, status, location, dates) applied together.
3. `03-sorting-dropdown.png` — Sorting dropdown and sorted items.
4. `04-pagination-page-1.png` — Pagination bar on Page 1.
5. `05-pagination-page-2.png` — Pagination bar on Page 2.
6. `06-empty-search-results.png` — Friendly empty state for unmatched search.
7. `07-network-query-params.png` — DevTools Network tab showing combined query parameters and `pagination` JSON.
8. `08-mongodb-atlas-indexes.png` — MongoDB Atlas Indexes tab showing the 5 `items` collection indexes.

## 14. Result
Advanced MongoDB data operations—including safe keyword search, multi-field filtering, whitelisted sorting, `.skip()`/`.limit()` pagination, and schema indexing—were successfully implemented in the Express backend and integrated into the React **Campus Lost and Found Portal**.

## 15. Date of Submission
DD/MM/YYYY
