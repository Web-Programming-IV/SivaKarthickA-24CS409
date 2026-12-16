# EXPERIMENT 04

## 1. Experiment Number
Experiment 04

## 2. Title
User Authentication with JWT

## 3. Aim
To implement secure user registration, login, logout, password hashing with **bcrypt**, **JWT** token generation and verification, Express authentication middleware, item ownership authorization, and React `AuthContext` state management in the **Campus Lost and Found Portal**.

## 4. Token Storage Strategy & Security Notes
- **Chosen Strategy:** `HttpOnly` cookie (`token`) set by the Express server (`httpOnly: true`, `sameSite: "lax"`, `secure: true` in production, `maxAge: 7 days`).
- **Why this is safer than `localStorage`:** Client-side JavaScript cannot read an `HttpOnly` cookie, which protects the JWT against XSS token theft.
- **React state:** `AuthContext` keeps only the non-sensitive user profile (`id`, `name`, `email`) in memory and restores the session via `GET /api/auth/me` with `credentials: "include"`.
- **API testing support:** The `protect` middleware also accepts `Authorization: Bearer <token>` headers so Postman / API scripts can authenticate cleanly.
- **Trade-offs:** Cookies require `credentials: "include"` and same-site configuration (handled seamlessly via the Vite `/api` proxy in development). In production across separate origins, `SameSite=None; Secure` and strict CORS origin allow-listing + CSRF protections are recommended.
- **Secrets & Passwords:** `JWT_SECRET` and `MONGODB_URI` live strictly in `backend/.env` (gitignored). Passwords are hashed with `bcryptjs` (salt rounds: `10`) and excluded from queries by default (`select: false`).

## 5. Algorithm / Procedure
1. Install `bcryptjs`, `jsonwebtoken`, and `cookie-parser` inside `backend/`.
2. Create `backend/models/User.js` with `name`, unique lowercase `email`, hashed `password` (`pre("save")` hook), and `comparePassword()` method.
3. Create `backend/utils/generateToken.js` to sign JWTs and manage `HttpOnly` cookies (`setTokenCookie`, `clearTokenCookie`).
4. Create `backend/middleware/authMiddleware.js` (`protect`) to read and verify the JWT from cookie or Bearer header, attach `req.user`, and handle missing/invalid/expired tokens with `401 Unauthorized`.
5. Create `backend/controllers/authController.js` and `backend/routes/authRoutes.js`:
   - `POST /api/auth/register` — registers user, rejects duplicate emails with `409 Conflict`, issues JWT cookie.
   - `POST /api/auth/login` — verifies bcrypt password, rejects invalid credentials with `401 Unauthorized`, issues JWT cookie.
   - `POST /api/auth/logout` — clears the JWT cookie.
   - `GET /api/auth/me` — protected route returning the logged-in user's profile.
6. Update `backend/models/Item.js` to store `createdBy` (`ObjectId` ref `User`) and `createdByName`.
7. Update `backend/routes/itemRoutes.js` and `backend/controllers/itemController.js`:
   - Protect `POST /api/items`, `PUT /api/items/:id`, and `DELETE /api/items/:id` with `protect`.
   - Enforce ownership checks on `PUT` and `DELETE`, returning `403 Forbidden` if a different user attempts to modify or delete an item.
   - Keep `GET /api/items` and `GET /api/items/:id` public for browsing.
8. Add `AuthProvider` / `useAuth` (`frontend/src/context/AuthContext.jsx`), `ProtectedRoute.jsx`, `LoginPage.jsx`, and `RegisterPage.jsx`.
9. Update `Navbar.jsx` (Login/Register vs user name + Logout) and `ItemDetailsPage.jsx` (show Update/Delete controls only to the item's reporter).

## 6. Software Required
- **Node.js** (`v24.12.0`)
- **Express.js** (`^4.21.2`) + `cookie-parser`
- **Mongoose** (`^9.x`) + **MongoDB Atlas**
- **bcryptjs** (password hashing)
- **jsonwebtoken** (JWT signing & verification)
- **React.js** (`^19.0.0`) + **React Router DOM** + **Vite**

## 7. Authentication Endpoints Summary

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | No | Create account, hash password, set JWT cookie (`201`) |
| `POST` | `/api/auth/login` | No | Verify credentials, set JWT cookie (`200`) |
| `POST` | `/api/auth/logout` | No | Clear JWT cookie (`200`) |
| `GET` | `/api/auth/me` | Yes | Return authenticated user profile (`200` / `401`) |
| `POST` | `/api/items` | Yes | Create item linked to `req.user._id` (`201` / `401`) |
| `PUT` | `/api/items/:id` | Yes (Owner) | Update own item (`200` / `401` / `403`) |
| `DELETE` | `/api/items/:id` | Yes (Owner) | Delete own item (`200` / `401` / `403`) |

## 8. Execution Steps
1. Ensure `backend/.env` contains `MONGODB_URI` and a strong random `JWT_SECRET`.
2. Start the backend server:
   ```powershell
   cd backend
   npm.cmd install
   npm.cmd start
   ```
3. Start the frontend dev server in a second terminal:
   ```powershell
   cd frontend
   npm.cmd run dev
   ```
4. Open `http://localhost:5173`, register a new account, report an item, verify ownership controls, and log out.

## 9. Output

### Verified Live Auth, Token & Ownership Test Results
Tested against live Express server + MongoDB Atlas (`campusLostFound`), then cleaned up all temporary test records:

| Test Case | HTTP Status | Result |
|---|---|---|
| Register User A (`POST /api/auth/register`) | `201 Created` | Account created, `HttpOnly` cookie set |
| Duplicate email registration | `409 Conflict` | Rejected (`An account with this email already exists`) |
| Login with wrong password | `401 Unauthorized` | Rejected (`Invalid email or password`) |
| Login with valid credentials | `200 OK` | Authenticated, `HttpOnly` cookie issued |
| `GET /api/auth/me` without token | `401 Unauthorized` | Rejected (`Authentication required. Please log in.`) |
| `GET /api/auth/me` with valid cookie | `200 OK` | Returned authenticated user profile |
| `GET /api/auth/me` with expired JWT | `401 Unauthorized` | Rejected (`Session expired. Please log in again.`) |
| `POST /api/items` without auth | `401 Unauthorized` | Rejected |
| `POST /api/items` as User A | `201 Created` | Created with `createdBy` and `createdByName` |
| `PUT /api/items/:id` as User B (non-owner) | `403 Forbidden` | Rejected (`Forbidden: you can only update items that you reported`) |
| `DELETE /api/items/:id` as User B (non-owner) | `403 Forbidden` | Rejected (`Forbidden: you can only delete items that you reported`) |
| `PUT /api/items/:id` as User A (owner) | `200 OK` | Updated successfully |
| `DELETE /api/items/:id` as User A (owner) | `200 OK` | Deleted successfully |
| `POST /api/auth/logout` | `200 OK` | Cookie cleared (`token=;`) |
| MongoDB password hash check | — | `isBcryptHash=true`, `notPlaintext=true` |

### Verified Frontend Build Output
`npm.cmd --prefix frontend run build` succeeded:
```
vite v6.4.6 building for production...
transforming...
✓ 58 modules transformed.
dist/index.html                   0.41 kB │ gzip:  0.28 kB
dist/assets/index-D55zWW56.css   10.08 kB │ gzip:  2.50 kB
dist/assets/index-U8_WCHr8.js   286.63 kB │ gzip: 89.35 kB
✓ built in 3.06s
```

### Screenshots to Capture (`screenshots/` folder)
Save actual screenshots in `24CS409- Web Programming IV/EXP 4/screenshots/`:
1. `01-register-page.png` — Registration form.
2. `02-login-page.png` — Login form.
3. `03-navbar-logged-in.png` — Navbar displaying user name pill and Logout button.
4. `04-protected-route-redirect.png` — Visiting `/report` while logged out redirecting to `/login`.
5. `05-owner-controls.png` — Item Details page showing Update/Delete controls for the reporter.
6. `06-mongodb-users-hashed-password.png` — Atlas `users` collection showing the bcrypt-hashed password (`$2...`).

## 10. Result
Complete JWT-based user authentication with `bcryptjs` password hashing, `HttpOnly` cookie session management, protected Express routes, item ownership enforcement, and React `AuthContext` was successfully implemented and verified against MongoDB Atlas.

## 11. Date of Submission
DD/MM/YYYY
