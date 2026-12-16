# EXPERIMENT 02

## 1. Experiment Number
Experiment 02

## 2. Title
Building REST APIs with Express.js & MongoDB

## 3. Aim
To connect the Express.js backend to **MongoDB Atlas** using **Mongoose**, design a structured data model for campus lost and found items, implement full CRUD REST API endpoints with proper HTTP status codes, and handle invalid requests and database errors cleanly.

## 4. Algorithm / Procedure
1. Install the `mongoose` ODM package inside `backend/`.
2. Configure the MongoDB Atlas connection string securely in `backend/.env` (never committed to Git). Keep placeholders only in `backend/.env.example`.
3. Create `backend/config/db.js` to establish the MongoDB connection using `process.env.MONGODB_URI` without logging credentials.
4. Design the Mongoose schema in `backend/models/Item.js` with validation rules for `title`, `type` (`lost`/`found`), `category`, `description`, `location`, `date`, `contactInfo`, and `status` (`open`/`claimed`/`returned`).
5. Create `backend/controllers/itemController.js` implementing:
   - `createItem` — `POST /api/items` (`201 Created`)
   - `getItems` — `GET /api/items` with optional `?type=` and `?status=` filters (`200 OK`)
   - `getItemById` — `GET /api/items/:id` (`200 OK`, `400 Bad Request`, `404 Not Found`)
   - `updateItem` — `PUT /api/items/:id` with schema validators enabled (`200 OK`, `400`, `404`)
   - `deleteItem` — `DELETE /api/items/:id` (`200 OK`, `400`, `404`)
6. Define the Express routes in `backend/routes/itemRoutes.js`.
7. Add centralized error-handling middleware in `backend/middleware/errorHandler.js` to convert malformed JSON, Mongoose `CastError`, `ValidationError`, and duplicate key errors into clean JSON responses.
8. Update `backend/server.js` to connect to MongoDB Atlas before listening, mount `/api/items`, report database status inside `GET /api/health`, and attach the error handler.
9. Test every endpoint against the live MongoDB Atlas cluster and verify status codes and error responses.

## 5. Software Required
- **Node.js** (`v24.12.0`)
- **npm** (`11.6.2`; use `npm.cmd` on Windows PowerShell if needed)
- **Express.js** (`^4.21.2`)
- **Mongoose** (`^9.x`)
- **MongoDB Atlas** (Free Tier cloud database)
- **Postman** / Node.js `fetch` API for endpoint testing
- **Git & GitHub** (`2.56.1.windows.2`)

## 6. Program / Important Source Code

### Files Added / Updated in Experiment 2
- `backend/config/db.js` — MongoDB Atlas connection helper
- `backend/models/Item.js` — Mongoose schema & model for lost/found items
- `backend/controllers/itemController.js` — CRUD controller functions
- `backend/routes/itemRoutes.js` — `/api/items` route definitions
- `backend/middleware/errorHandler.js` — Centralized JSON error handler
- `backend/server.js` — Server startup, `/api/health` DB status, and route mounting

### REST API Endpoints Summary

| Method | Endpoint | Description | Success Status |
|---|---|---|---|
| `GET` | `/api/health` | Check server & MongoDB connection status | `200 OK` |
| `POST` | `/api/items` | Add a new lost or found item | `201 Created` |
| `GET` | `/api/items` | Retrieve all items (supports `?type=lost|found` and `?status=open|claimed|returned`) | `200 OK` |
| `GET` | `/api/items/:id` | Retrieve a single item by MongoDB ObjectId | `200 OK` |
| `PUT` | `/api/items/:id` | Update item details / status | `200 OK` |
| `DELETE` | `/api/items/:id` | Delete an item by ID | `200 OK` |

### Example Request Bodies

#### Create Item (`POST /api/items`)
```json
{
  "title": "Blue Scientific Calculator",
  "type": "lost",
  "category": "Electronics",
  "description": "Casio fx-991EX left near the front bench in Lab 2.",
  "location": "CS Block - Lab 2",
  "date": "2026-12-15",
  "contactInfo": "student@campus.edu"
}
```

#### Update Item (`PUT /api/items/:id`)
```json
{
  "status": "claimed",
  "location": "CS Block - Lost & Found Desk"
}
```

## 7. Execution Steps
1. Copy `backend/.env.example` to `backend/.env` and set your own MongoDB Atlas connection string in `MONGODB_URI`.
2. Install dependencies and start the server:
   ```powershell
   cd backend
   npm.cmd install
   npm.cmd start
   ```
3. Verify the console displays:
   ```
   MongoDB connected: <cluster-host> (db: campusLostFound)
   Server is running on http://localhost:5000
   ```
4. Test the endpoints in **Postman** (or `curl` / `fetch`) using `http://localhost:5000/api/items`.

## 8. Output

### Verified Live MongoDB Atlas & API Test Results
Every endpoint was tested against the live Express server connected to MongoDB Atlas (`db: campusLostFound`):

- **`GET /api/health`** → `200 OK`
  ```json
  {
    "status": "OK",
    "service": "Campus Lost and Found Portal API",
    "database": "connected",
    "message": "Backend server is running and connected successfully!"
  }
  ```

- **`POST /api/items`** → `201 Created`
  ```json
  {
    "success": true,
    "message": "Item reported successfully",
    "data": {
      "_id": "6b220278dea938115947e9e9",
      "title": "Blue Scientific Calculator",
      "type": "lost",
      "category": "Electronics",
      "description": "Casio fx-991EX left near the front bench in Lab 2.",
      "location": "CS Block - Lab 2",
      "date": "2026-12-15T00:00:00.000Z",
      "contactInfo": "student@campus.edu",
      "status": "open"
    }
  }
  ```

- **`GET /api/items`** → `200 OK` (`count: 1`, returns array of reported items)
- **`GET /api/items?type=lost`** → `200 OK` (`count: 1`, filtered to lost items)
- **`GET /api/items/:id`** → `200 OK` (returns matching item)
- **`GET /api/items/not-a-valid-id`** → `400 Bad Request` (`{ "success": false, "message": "Invalid item ID format" }`)
- **`POST /api/items` (missing required fields)** → `400 Bad Request`
  ```json
  {
    "success": false,
    "message": "Validation failed",
    "errors": {
      "type": "Item type is required (lost or found)",
      "category": "Category is required",
      "description": "Description is required",
      "location": "Campus location is required",
      "date": "Date lost or found is required",
      "contactInfo": "Contact email or phone number is required"
    }
  }
  ```
- **`PUT /api/items/:id`** → `200 OK` (`status` updated to `"claimed"`, `location` updated to `"CS Block - Lost & Found Desk"`)
- **`DELETE /api/items/:id`** → `200 OK` (`{ "success": true, "message": "Item deleted successfully", "data": { "id": "6b220278dea938115947e9e9" } }`)
- **`GET /api/items/:id` (after deletion)** → `404 Not Found` (`{ "success": false, "message": "Item not found" }`)

### Screenshots to Capture (`screenshots/` folder)
Save actual screenshots from Postman and MongoDB Atlas inside `24CS409- Web Programming IV/EXP 2/screenshots/`:
1. `01-backend-atlas-connected.png` — Terminal showing MongoDB connected and server running on port 5000.
2. `02-post-item.png` — Postman `POST /api/items` returning `201 Created`.
3. `03-get-all-items.png` — Postman `GET /api/items` returning `200 OK`.
4. `04-put-item.png` — Postman `PUT /api/items/:id` returning `200 OK`.
5. `05-delete-item.png` — Postman `DELETE /api/items/:id` returning `200 OK`.
6. `06-validation-error.png` — Postman `POST /api/items` with missing fields returning `400 Bad Request`.
7. `07-mongodb-atlas-collection.png` — MongoDB Atlas Data Explorer showing the `items` collection in `campusLostFound`.

## 9. Result
The Express.js backend was successfully connected to **MongoDB Atlas** using **Mongoose**, and all CRUD REST API endpoints (`POST`, `GET`, `GET by ID`, `PUT`, `DELETE`) along with query filtering, request validation, and error handling were implemented and verified with proper HTTP status codes.

## 10. Date of Submission
DD/MM/YYYY
