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

# FSD-31 – Certification Approval Management System

## Project Overview

The **Certification Approval Management System (CAMS)** is a full-stack web application developed for the FSD-31 assignment. It manages the submission, verification, approval and rejection of certification requests.

The system provides two user roles: Applicant and Verifier.

Applicants can register, log in, submit certification requests and track their approval status. Verifiers can review submitted requests and approve or reject them.

Each certification request can receive only one final decision. Once a request is approved or rejected, further decisions are not allowed.

## Features

- Applicant and Verifier registration and login.
- JWT-based user authentication.
- Role-based access control.
- Secure password hashing using bcryptjs.
- Certification request submission.
- Applicant dashboard to track certification status.
- Verifier dashboard to review pending requests.
- Certification approval and rejection.
- Single-action enforcement for approval decisions.
- MongoDB database integration using Mongoose.
- Environment-based configuration.
- React-based user interface.
- Protected frontend routes.
- REST API endpoints.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Routing | React Router |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JSON Web Token (JWT) |
| Password Security | bcryptjs |
| API Testing | Postman / Browser |

## Project Structure

```text
CERTIFICATION-APPROVAL-MANAGEMENT-SYSTEM/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   └── Certification.js
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   └── certification.routes.js
│   │   ├── utils/
│   │   │   └── asyncHandler.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AuthPage.jsx
│   │   │   ├── ApplicantDashboard.jsx
│   │   │   └── VerifierDashboard.jsx
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   └── package.json
│
└── README.md
```

## Requirements

- Node.js 18.18 or later.
- npm.
- MongoDB Atlas account or local MongoDB installation.
- Git.

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/haarishajakkirhussain-star/CERTIFICATION-APPROVAL-MANAGEMENT-SYSTEM.git
```

```bash
cd CERTIFICATION-APPROVAL-MANAGEMENT-SYSTEM
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create an environment file:

```bash
cp .env.example .env
```

Configure the backend `.env` file:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```

Replace the MongoDB connection string and JWT secret with your own values.

Start the backend:

```bash
npm start
```

For development:

```bash
npm run dev
```

Backend API base URL:

```text
http://localhost:5000/api
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

Create the frontend environment file:

```bash
cp .env.example .env
```

Configure the frontend `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the application:

```text
http://localhost:5173
```

## User Roles and Workflow

### Applicant

1. Register an account as an Applicant.
2. Log in using registered credentials.
3. Submit a certification request.
4. Enter certification name, issuing organization, credential ID and issue date.
5. View submitted certification requests.
6. Track request status as Pending, Approved or Rejected.

### Verifier

1. Register an account as a Verifier.
2. Log in using registered credentials.
3. View pending certification requests.
4. Review submitted certification details.
5. Approve or reject a certification request.
6. Provide remarks when making a decision.

### Approval Workflow

```text
Applicant Registration
        |
        v
Applicant Login
        |
        v
Submit Certification
        |
        v
Pending Verification
        |
        v
Verifier Review
        |
        v
  Approve / Reject
        |
        v
Final Status Updated
```

A certification request can only be decided once. The backend uses an atomic database update to prevent multiple decisions on the same pending request.

## API Documentation

Base URL:

```text
http://localhost:5000/api
```

### Authentication Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a new user |
| POST | `/auth/login` | Public | Authenticate user and receive JWT |
| GET | `/auth/me` | Authenticated | Get current user details |

### Certification Endpoints

All certification endpoints require a valid JWT bearer token.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/certifications` | Applicant | Submit certification request |
| GET | `/certifications/mine` | Applicant | View own requests |
| GET | `/certifications/pending` | Verifier | View pending requests |
| GET | `/certifications` | Verifier | View all requests |
| PATCH | `/certifications/:id/decision` | Verifier | Approve or reject a request |

### Health Check Endpoint

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/health` | Public | Check API server status |

Full endpoint:

```text
http://localhost:5000/api/health
```

Expected response:

```json
{
  "status": "ok",
  "service": "Certification Approval API"
}
```

### Example Registration Request

```json
{
  "name": "Alex Applicant",
  "email": "alex@example.com",
  "password": "Password123!",
  "role": "APPLICANT"
}
```

Use `VERIFIER` instead of `APPLICANT` to create a verifier account for assignment testing.

### Example Certification Submission

```json
{
  "certificationName": "Java Programming Certification",
  "issuingOrganization": "Training Institute",
  "credentialId": "JAVA-001",
  "issueDate": "2026-11-14",
  "notes": "Completed Java certification."
}
```

### Example Approval Request

```json
{
  "decision": "APPROVED",
  "remarks": "Certification details verified."
}
```

To reject a request, use:

```json
{
  "decision": "REJECTED",
  "remarks": "Certification details could not be verified."
}
```

## Security Implementation

- Passwords are hashed using bcryptjs.
- JWT is used for authentication.
- Protected API routes require valid authentication.
- Role-based middleware restricts access to authorized users.
- Applicant and Verifier permissions are checked on the backend.
- Mongoose validates database records.
- Input validation prevents invalid certification data.
- Atomic database updates prevent repeated approval or rejection.
- Sensitive configuration values are stored in environment variables.
- Environment files are excluded from Git using `.gitignore`.

## Deployment

The application supports deployment using cloud hosting services.

### Backend

The backend can be deployed to Render or another Node.js hosting provider.

Required environment variables:

- `PORT`
- `MONGO_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `CLIENT_URL`

### Frontend

The React frontend can be deployed using Vercel or another static hosting provider.

Required environment variable:

```env
VITE_API_URL=your_deployed_backend_api_url
```

Configure the backend `CLIENT_URL` with the deployed frontend origin.

MongoDB Atlas is used for cloud database storage.

## Future Enhancements

- Swagger/OpenAPI interactive API documentation.
- Email notifications for certification decisions.
- Admin dashboard for user management.
- Document upload for certification proof.
- Advanced reporting and analytics.
- Improved audit history for verification decisions.

## Conclusion

The Certification Approval Management System provides a centralized platform for managing certification requests and verification activities. It implements role-based authentication, certification submission, approval and rejection workflows, and single-action enforcement using Node.js, Express.js, React.js and MongoDB.

The system demonstrates full-stack development, REST API implementation, database integration, authentication and authorization, and secure approval management.

---

**Project:** FSD-31 – Certification Approval Management System

**Repository:** https://github.com/haarishajakkirhussain-star/CERTIFICATION-APPROVAL-MANAGEMENT-SYSTEM
