# EXPERIMENT 05

## 1. Experiment Number
Experiment 05

## 2. Title
Form Validation & Error Handling in React

## 3. Aim
To implement comprehensive client-side form validation, field-specific error messages, backend validation error mapping, network/server error handling, and user-friendly success/error toast notifications across the **Register**, **Login**, and **Report an Item** forms in the **Campus Lost and Found Portal**.

## 4. Algorithm / Procedure
1. Create pure, reusable validation utilities in `frontend/src/utils/validators.js`:
   - `validateEmail()` — checks required & email format regex.
   - `validatePassword()` — checks min length (`6`) and letter + number requirement for registration.
   - `validateRegisterForm()` — validates `name`, `email`, `password`, and `confirmPassword` match.
   - `validateLoginForm()` — validates `email` format and required `password`.
   - `validateItemForm()` — validates `type`, `title` (3–100 chars), `category`, `date` (not in future), `location` (3–150 chars), `description` (10–1000 chars), and `contactInfo` (email or 10-digit phone).
2. Create a global toast notification system:
   - `frontend/src/components/Toast.jsx` — accessible notification banner (`role="status"` / `role="alert"`) with dismiss button.
   - `frontend/src/context/NotificationContext.jsx` — `NotificationProvider` & `useNotification()` hook with auto-dismiss.
3. Enhance `frontend/src/services/api.js`:
   - Catch `fetch` network failures and throw a clear, user-friendly network error message.
   - Provide clean fallback messages for `5xx` server errors.
   - Preserve structured backend field errors (`error.errors`).
4. Update `RegisterPage.jsx`, `LoginPage.jsx`, and `ReportItemPage.jsx`:
   - Add `noValidate` on `<form>` to use consistent custom React validation.
   - Validate fields on blur, clear field errors on change, and prevent invalid submissions.
   - Highlight invalid fields with `.input-error`, `aria-invalid`, and inline error messages.
   - Merge backend validation errors directly onto matching form fields.
   - Display description character counter (`length / 1000`) and password requirement hints.
   - Trigger toast notifications on success and error.
5. Update `Navbar.jsx` and `ItemDetailsPage.jsx` to show toast notifications for logout, status updates, and item deletion.
6. Wrap `<AuthProvider>` inside `<NotificationProvider>` in `frontend/src/main.jsx`.
7. Add responsive error/toast styles in `frontend/src/index.css`.
8. Unit-test all validators and verify the React production build (`npm.cmd run build`).

## 5. Software Required
- **Node.js** (`v24.12.0`)
- **React.js** (`^19.0.0`)
- **React Router DOM** (`^7.x`)
- **Vite** (`^6.2.0`)
- **CSS3**

## 6. Program / Important Source Code

### New & Updated Files in Experiment 5
- `frontend/src/utils/validators.js` — Reusable form validation logic
- `frontend/src/components/Toast.jsx` — Accessible toast notification component
- `frontend/src/context/NotificationContext.jsx` — Global notification context & provider
- `frontend/src/services/api.js` — Network failure and `5xx` server error handling
- `frontend/src/pages/RegisterPage.jsx` — Validation + confirm password + hints + toasts
- `frontend/src/pages/LoginPage.jsx` — Validation + inline errors + toasts
- `frontend/src/pages/ReportItemPage.jsx` — Validation + character counter + future-date check + toasts
- `frontend/src/pages/ItemDetailsPage.jsx` — Status update & deletion toast notifications
- `frontend/src/components/Navbar.jsx` — Logout confirmation toast
- `frontend/src/index.css` — `.input-error`, `.field-hint`, `.char-counter`, and toast styles

## 7. Execution Steps
1. Start the backend server (terminal 1):
   ```powershell
   cd backend
   npm.cmd start
   ```
2. Start the frontend dev server (terminal 2):
   ```powershell
   cd frontend
   npm.cmd run dev
   ```
3. Open `http://localhost:5173` and test:
   - Submitting empty/invalid **Register**, **Login**, and **Report an Item** forms.
   - Confirming field-specific inline error messages appear and submission is blocked.
   - Submitting valid data and verifying success toast notifications appear.
   - Stopping the backend briefly and submitting a form to see the friendly network error alert and toast.

## 8. Output

### Verified Validator Unit Test Output
```
regInvalid: {
  "name": "Full name must be at least 2 characters.",
  "email": "Please enter a valid email address.",
  "password": "Password must be at least 6 characters long.",
  "confirmPassword": "Passwords do not match."
}
regValid hasErrors: false
loginInvalid: {
  "email": "Email address is required.",
  "password": "Password is required."
}
loginValid hasErrors: false
itemInvalid: {
  "title": "Title must be at least 3 characters.",
  "category": "Please select a category.",
  "date": "Date cannot be in the future.",
  "location": "Location must be at least 3 characters.",
  "description": "Please provide at least 10 characters describing the item.",
  "contactInfo": "Enter a valid email address or 10-digit phone number."
}
itemValid hasErrors: false
ALL_VALIDATOR_TESTS_PASSED
```

### Verified Frontend Build Output
`npm.cmd --prefix frontend run build` succeeded:
```
vite v6.4.6 building for production...
transforming...
✓ 61 modules transformed.
dist/index.html                   0.41 kB │ gzip:  0.28 kB
dist/assets/index-C4pbVRRN.css   11.30 kB │ gzip:  2.82 kB
dist/assets/index-Bkr0RRak.js   294.66 kB │ gzip: 91.26 kB
✓ built in 2.92s
```

### Screenshots to Capture (`screenshots/` folder)
Save actual screenshots in `24CS409- Web Programming IV/EXP 5/screenshots/`:
1. `01-register-validation-errors.png` — Registration form showing inline field errors (invalid email, weak password, mismatched confirm password).
2. `02-login-validation-errors.png` — Login form blocking invalid/empty submission.
3. `03-report-form-validation.png` — Report an Item form showing field errors and description character counter.
4. `04-success-toast-notification.png` — Green success toast after login or submitting a report.
5. `05-network-error-handling.png` — Friendly error message/toast displayed when the backend server is stopped.

## 9. Result
Client-side form validation, field-specific error messages, prevention of invalid submissions, backend validation error mapping, network/server failure handling, and toast notifications were successfully implemented and verified across all forms in the **Campus Lost and Found Portal**.

## 10. Date of Submission
DD/MM/YYYY
