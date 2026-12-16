# Campus Lost and Found Portal

A progressive **MERN Stack** web application developed for **Web Programming IV (24CS409)** lab experiments (Experiments 1–5).

## Repository Structure

```
SivaKarthickA-24CS409/
├── backend/                     # Node.js + Express.js backend API
├── frontend/                    # React.js (Vite) frontend application
├── 24CS409- Web Programming IV/ # Lab experiment folders (EXP 1 - EXP 10)
│   ├── EXP 1/                   # Introduction to MERN Stack
│   ├── EXP 2/                   # Building REST APIs with Express.js & MongoDB
│   ├── EXP 3/                   # Building the Frontend with React
│   ├── EXP 4/                   # User Authentication with JWT
│   ├── EXP 5/                   # Form Validation & Error Handling in React
│   └── EXP 6 - EXP 10/          # Preserved existing lab folders
├── .gitignore
└── README.md
```

## Tech Stack

- **MongoDB Atlas** — Cloud NoSQL database (starting Experiment 2)
- **Express.js** — Backend REST API framework
- **React.js (Vite)** — Frontend UI library and build tool
- **Node.js** — JavaScript runtime
- **JWT & bcrypt** — Authentication and password hashing (starting Experiment 4)
- **CSS** — Responsive custom styling

## Completed Experiments

- [x] **Experiment 1:** Introduction to MERN Stack — Initial backend & React (Vite) setup with live `/api/health` connection check (`24CS409- Web Programming IV/EXP 1/Readme.md`)
- [x] **Experiment 2:** Building REST APIs with Express.js & MongoDB — Mongoose `Item` model, full CRUD `/api/items` endpoints, validation & error handling (`24CS409- Web Programming IV/EXP 2/Readme.md`)
- [x] **Experiment 3:** Building the Frontend with React — Responsive UI with Home, Lost Items, Found Items, Report Item, Item Details, Navbar, Footer, search/filter, loading & empty states (`24CS409- Web Programming IV/EXP 3/Readme.md`)
- [x] **Experiment 4:** User Authentication with JWT — `bcryptjs` hashing, `HttpOnly` JWT cookies, protected routes, item ownership checks, React `AuthContext`, Login/Register/Logout (`24CS409- Web Programming IV/EXP 4/Readme.md`)
- [x] **Experiment 5:** Form Validation & Error Handling in React — Reusable validators, inline field errors, confirm password, backend/network error handling, and toast notifications (`24CS409- Web Programming IV/EXP 5/Readme.md`)

## Quick Start (Experiment 1)

### 1. Start the Backend Server

```powershell
cd backend
npm.cmd install
npm.cmd start
```

The Express server runs at `http://localhost:5000`.  
Test the health endpoint at `http://localhost:5000/api/health`.

### 2. Start the Frontend Server

Open a second terminal:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open `http://localhost:5173` in your browser to view the **Campus Lost and Found Portal** homepage and verify the backend connection status.

> **Note:** On Windows PowerShell systems where script execution policy blocks `npm.ps1`, use `npm.cmd` instead of `npm`.
