# EXPERIMENT 01

## 1. Experiment Number
Experiment 01

## 2. Title
Introduction to MERN Stack

## 3. Aim
To understand the purpose and architecture of the MERN stack (MongoDB, Express.js, React.js, and Node.js), set up the initial project structure for the **Campus Lost and Found Portal**, create a basic Express.js backend and React.js (Vite) frontend, and establish a working frontend-to-backend connection.

## 4. Purpose of MERN Stack Components

| Component | Role | Purpose in Campus Lost and Found Portal |
|---|---|---|
| **MongoDB** | NoSQL Database | Stores lost/found item reports and user accounts as flexible JSON-like documents. *(Integrated in Experiment 2 using MongoDB Atlas free tier.)* |
| **Express.js** | Backend Framework | Runs on top of Node.js to provide REST API endpoints, middleware, CORS handling, and error handling. |
| **React.js** | Frontend Library | Builds a fast, responsive, component-based user interface for students using Vite as the build tool. |
| **Node.js** | JavaScript Runtime | Executes JavaScript server-side to power the Express backend and manage packages via npm. |

## 5. Algorithm / Procedure
1. Verify that **Node.js**, **npm**, and **Git** are installed on the system.
2. Inspect the existing repository structure and preserve all existing lab folders and `.docx` files.
3. Create a root `.gitignore` file to exclude `node_modules/`, `.env`, build outputs (`dist/`), and log files.
4. Set up the `backend/` directory:
   - Initialize `package.json` with `express`, `cors`, and `dotenv`.
   - Create `.env.example` documenting configuration variables (`PORT`, `CLIENT_URL`, `MONGODB_URI`, `JWT_SECRET`).
   - Create `server.js` with CORS enabled, a welcome route (`GET /`), a health-check route (`GET /api/health`), and a `404` fallback handler.
5. Set up the `frontend/` directory using **React + Vite**:
   - Configure `vite.config.js` with a dev proxy forwarding `/api` requests to `http://localhost:5000`.
   - Build a responsive homepage in `src/App.jsx` and `src/index.css` introducing the **Campus Lost and Found Portal** and the MERN stack.
   - Fetch `/api/health` on page load (with a **Re-check Connection** button) to display live backend connection status.
6. Install dependencies for both `backend/` and `frontend/`.
7. Start the backend server and test `GET /`, `GET /api/health`, and an unknown route (`404`).
8. Run the frontend build (`npm.cmd run build`) and verify there are no compilation errors.

## 6. Software Required
- **Node.js** (tested with `v24.12.0`)
- **npm** (tested with `11.6.2`; use `npm.cmd` on Windows PowerShell if script execution policy blocks `npm.ps1`)
- **Express.js** (`^4.21.2`)
- **React.js** (`^19.0.0`) with **Vite** (`^6.2.0`)
- **MongoDB Atlas** (selected for database integration starting in Experiment 2)
- **Git & GitHub** (`2.56.1.windows.2`)
- **Code Editor:** Google Antigravity

## 7. Program / Important Source Code

### Project Structure Created in Experiment 1
```
SivaKarthickA-24CS409/
├── backend/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
├── 24CS409- Web Programming IV/
│   └── EXP 1/
│       ├── Introduction to MERN Stack.docx
│       ├── Readme.md
│       └── screenshots/
├── .gitignore
└── README.md
```

### `backend/server.js`
```javascript
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

app.use(
  cors({
    origin: [CLIENT_URL, "http://127.0.0.1:5173"],
    credentials: true,
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    project: "Campus Lost and Found Portal",
    message: "Welcome to the Campus Lost and Found Portal API",
    experiment: "Experiment 1 - Introduction to MERN Stack",
    healthEndpoint: "/api/health",
  });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    service: "Campus Lost and Found Portal API",
    message: "Backend server is running and connected successfully!",
    timestamp: new Date().toISOString(),
  });
});

app.use((req, res) => {
  res.status(404).json({
    status: "ERROR",
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
```

### `frontend/vite.config.js`
```javascript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
});
```

### Key Frontend Connection Logic (`frontend/src/App.jsx`)
The homepage calls `GET /api/health` on mount using the Fetch API and displays one of three live states: **Checking...**, **Connected**, or **Disconnected**, along with a **Re-check Connection** button.

## 8. Execution Steps

### Step 1: Run the Backend Server
```powershell
cd backend
npm.cmd install
npm.cmd start
```
Expected console message:
```
Server is running on http://localhost:5000
```

### Step 2: Run the Frontend Development Server
Open a second terminal window:
```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```
Open `http://localhost:5173` in a web browser.

### Step 3: Build the Frontend (Optional Verification)
```powershell
cd frontend
npm.cmd run build
```

## 9. Output

### Verified Backend API Responses
Tested locally against `node backend/server.js`:

- **`GET http://localhost:5000/`** → Status `200`
  ```json
  {
    "project": "Campus Lost and Found Portal",
    "message": "Welcome to the Campus Lost and Found Portal API",
    "experiment": "Experiment 1 - Introduction to MERN Stack",
    "healthEndpoint": "/api/health"
  }
  ```

- **`GET http://localhost:5000/api/health`** → Status `200`
  ```json
  {
    "status": "OK",
    "service": "Campus Lost and Found Portal API",
    "message": "Backend server is running and connected successfully!",
    "timestamp": "2026-12-16T03:01:17.420Z"
  }
  ```

- **`GET http://localhost:5000/api/unknown`** → Status `404`
  ```json
  {
    "status": "ERROR",
    "message": "Route not found: GET /api/unknown"
  }
  ```

### Verified Frontend Build Output
`npm.cmd --prefix frontend run build` succeeded:
```
vite v6.4.6 building for production...
transforming...
✓ 29 modules transformed.
dist/index.html                   0.41 kB │ gzip:  0.28 kB
dist/assets/index-BJBrcbdK.css    3.80 kB │ gzip:  1.30 kB
dist/assets/index-DGjE0X1U.js   227.52 kB │ gzip: 70.86 kB
✓ built in 1.23s
```

### Screenshots to Capture (`screenshots/` folder)
After running both servers locally, capture and save these screenshots in `24CS409- Web Programming IV/EXP 1/screenshots/`:
1. `01-backend-terminal.png` — Terminal showing `Server is running on http://localhost:5000`.
2. `02-api-health-response.png` — Browser or Postman showing the JSON response from `http://localhost:5000/api/health`.
3. `03-frontend-homepage.png` — Browser showing `http://localhost:5173` with **Backend Connection Status: Connected**.
4. `04-frontend-disconnected.png` *(optional)* — Homepage showing graceful error state when the backend is stopped.

## 10. Result
The initial MERN stack project structure for the **Campus Lost and Found Portal** was created successfully. The Express.js backend server starts on port `5000` and serves valid JSON responses for `/` and `/api/health`, as well as a `404` response for unknown routes. The React (Vite) frontend builds cleanly with zero errors and is configured to connect to the backend via the `/api` proxy.

## 11. Date of Submission
DD/MM/YYYY
