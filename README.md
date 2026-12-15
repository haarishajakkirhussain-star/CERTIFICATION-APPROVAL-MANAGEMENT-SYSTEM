# Certification Approval Management System

A full-stack implementation of the FSD-31 assignment. Applicants submit certification requests and track their status. Verifiers review pending requests and approve or reject each request exactly once.

## Features

- Applicant and Verifier registration/login
- JWT-based authentication
- Role-based API authorization
- MongoDB persistence with Mongoose
- Applicant certification submission and status tracking
- Verifier queue and approve/reject actions
- **Single-action enforcement:** only a request with `status: "PENDING"` can be decided. The backend performs the decision with one atomic database update; later decisions are rejected.
- Environment-based configuration
- React frontend with role-specific dashboards

## Tech stack

- Frontend: React, Vite, React Router
- Backend: Node.js, Express
- Database: MongoDB with Mongoose
- Authentication: JWT and bcryptjs

## Project structure

```text
certification-approval-management-system/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── middleware/auth.js
│   │   ├── models/User.js
│   │   ├── models/Certification.js
│   │   ├── routes/auth.routes.js
│   │   ├── routes/certification.routes.js
│   │   ├── utils/asyncHandler.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/ProtectedRoute.jsx
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   └── package.json
└── README.md
```

## Requirements

- Node.js 18.18+ (Node.js 20 LTS recommended)
- MongoDB local installation or MongoDB Atlas database
- npm

## Run locally

### 1. Configure MongoDB and backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and set your MongoDB connection string and a long random JWT secret.

Example backend `.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/certification_approval
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

Backend runs at `http://localhost:5000`.

### 2. Configure and run frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Copy `.env.example` to `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:5173`.

## How to use

1. Register an account and choose **Applicant** or **Verifier**.
2. Sign in.
3. Applicant: submit a certification request with its name, issuing organization, credential ID, issue date, and optional notes.
4. Applicant: view the request status in the dashboard.
5. Verifier: view all pending requests and choose Approve or Reject.
6. Once decided, a request is no longer actionable. The API returns `409 Conflict` if anyone attempts another decision.

> For a real production deployment, verifier accounts should be created or enabled by an administrator rather than allowing public role selection. Public role selection is included here to make both assignment roles testable.

## API reference

Base URL: `http://localhost:5000/api`

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register applicant or verifier |
| POST | `/auth/login` | Public | Login and receive JWT |
| GET | `/auth/me` | Authenticated | Get current user |

Register body:

```json
{
  "name": "Alex Applicant",
  "email": "alex@example.com",
  "password": "Password123!",
  "role": "APPLICANT"
}
```

Use `"VERIFIER"` as the role to create a verifier account for assignment testing.

### Certification requests

All endpoints below require `Authorization: Bearer <token>`.

| Method | Endpoint | Role | Description |
|---|---|---|---|
| POST | `/certifications` | APPLICANT | Submit a request |
| GET | `/certifications/mine` | APPLICANT | List own requests |
| GET | `/certifications/pending` | VERIFIER | List pending requests |
| GET | `/certifications` | VERIFIER | List all requests |
| PATCH | `/certifications/:id/decision` | VERIFIER | Approve or reject once |

Decision body:

```json
{
  "decision": "APPROVED",
  "remarks": "Details checked."
}
```

Use `"REJECTED"` to reject. The server only updates records still in `PENDING` state. It does not permit changing an approved/rejected request.

## Deployment notes

- Deploy the backend to a Node-compatible host and set `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, and `PORT` as environment variables.
- Deploy the frontend to a static hosting provider and set `VITE_API_URL` to the deployed backend API URL.
- Add the deployed frontend origin to the backend `CLIENT_URL`.
- Use MongoDB Atlas or another managed MongoDB service for a hosted database.
- The ZIP contains source code and setup instructions; it does not include live deployment URLs or hosted infrastructure.

## Security notes

- Passwords are hashed using bcrypt.
- Protected routes validate JWTs.
- Backend routes enforce roles independently of the frontend.
- Mongoose schemas validate required data.
- Sensitive values are read from environment variables.
- Never commit `.env` files or share production secrets.
