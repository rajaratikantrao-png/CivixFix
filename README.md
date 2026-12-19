# CivixFix — Smart Public Complaint & Municipal Issue Tracking System

CivixFix is a full-stack MERN MVP that enables citizens to report local municipal issues (such as road damage, water supply faults, streetlights, and sanitation) and track resolution progress, while allowing municipal administrators to review and update complaint statuses.

---

## Tech Stack

- **Frontend:** React.js, Vite, React Router, Axios, Recharts, Plain CSS (ES Modules)
- **Backend:** Node.js, Express.js (ES Modules)
- **Database:** MongoDB Atlas with Mongoose
- **Authentication:** JSON Web Tokens (`jsonwebtoken`) and `bcrypt`

---

## Project Structure

```text
CivixFix/
├── .gitignore
├── README.md
├── client/                  # React + Vite frontend
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── components/
│       │   ├── AppLayout.jsx
│       │   ├── ComplaintFilters.jsx
│       │   ├── EmptyState.jsx
│       │   ├── Icons.jsx
│       │   ├── IssueCard.jsx
│       │   ├── LoadingSpinner.jsx
│       │   ├── Navbar.jsx
│       │   ├── ProtectedRoute.jsx
│       │   ├── PublicAnalyticsCharts.jsx
│       │   ├── PublicCategoryGrid.jsx
│       │   ├── PublicComplaintsSection.jsx
│       │   ├── PublicTrackingSection.jsx
│       │   ├── StatCard.jsx
│       │   ├── StatusBadge.jsx
│       │   └── TrackingTimeline.jsx
│       ├── constants/
│       ├── context/
│       │   ├── AuthContext.jsx
│       │   └── ToastContext.jsx
│       ├── pages/
│       │   ├── AdminDashboardPage.jsx
│       │   ├── AllComplaintsPage.jsx
│       │   ├── CitizenDashboardPage.jsx
│       │   ├── HomePage.jsx
│       │   ├── IssueDetailPage.jsx
│       │   ├── LoginPage.jsx
│       │   ├── MyIssuesPage.jsx
│       │   ├── RegisterPage.jsx
│       │   ├── ReportIssuePage.jsx
│       │   ├── StatusManagementPage.jsx
│       │   └── TrackComplaintPage.jsx
│       ├── services/
│       └── utils/
└── server/                  # Node.js + Express backend
    ├── .env.example
    ├── package.json
    └── src/
        ├── app.js
        ├── server.js
        ├── config/
        ├── controllers/
        ├── middleware/
        ├── models/
        │   ├── Complaint.js
        │   ├── Counter.js
        │   └── User.js
        ├── routes/
        ├── scripts/
        │   ├── seedAdmin.js
        │   └── testComplaints.js
        └── utils/
```

---

## Prerequisites

- **Node.js** (v20+ recommended) and **npm**
- A free **MongoDB Atlas** cluster and connection string

---

## Setup Instructions

### 1. Configure MongoDB Atlas

1. Log in to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a cluster (or use an existing one).
2. Under **Database Access**, create a database user with read/write permissions.
3. Under **Network Access**, allow your IP address (or `0.0.0.0/0` for local development).
4. Copy your connection string (`mongodb+srv://<username>:<password>@<cluster-url>/civixfix?retryWrites=true&w=majority`).

### 2. Backend Setup (`server/`)

```bash
cd server
npm install
```

Create your local environment file from the example:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Edit `server/.env` and fill in your real values:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/civixfix?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Start the backend server:

```bash
# Development mode (auto-reloads on file changes)
npm run dev

# Or standard start
npm start
```

The API server will run at `http://localhost:5000`.  
Verify the health-check endpoint at `http://localhost:5000/api/health`.

### 3. Frontend Setup (`client/`)

Open a new terminal window:

```bash
cd client
npm install
```

Optionally copy `client/.env.example` to `client/.env`:

```powershell
Copy-Item .env.example .env
```

Start the Vite development server:

```bash
npm run dev
```

The frontend will run at `http://localhost:5173` and proxy `/api` requests to `http://localhost:5000`.

### 4. Production Build Check (Frontend)

```bash
cd client
npm run build
```

---

## API Overview

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server & MongoDB health check |
| `GET` | `/api/complaints/public/overview` | Public | Aggregated public complaint stats, category/status breakdowns, and trends |
| `GET` | `/api/complaints/public/recent` | Public | Paginated public complaint list without private citizen data |
| `GET` | `/api/complaints/public/track/:trackingId` | Public | Public complaint status lookup by tracking ID without citizen data |
| `POST` | `/api/auth/register` | Public | Register a new citizen account |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT |
| `GET` | `/api/auth/me` | Protected | Get logged-in user profile |
| `POST` | `/api/complaints` | Protected | Create a complaint (supports optional `image` upload via Multer) |
| `GET` | `/api/complaints/my` | Protected | Get complaints of logged-in citizen (supports `search`, `category`, `status`) |
| `GET` | `/api/complaints/track/:trackingId` | Owner / Admin | Get complaint by unique tracking ID (`CFX-YYYY-NNNN`) |
| `GET` | `/api/complaints/:id` | Owner / Admin | Get complaint details |
| `GET` | `/api/complaints` | Admin | Get all complaints with `search`, `category`, and `status` filters |
| `PATCH` | `/api/complaints/:id/status` | Admin | Update complaint status and admin notes |
| `DELETE` | `/api/complaints/:id` | Owner (`Pending`) / Admin | Delete a complaint |

### Running Complaint API & Authorization Tests

```bash
cd server
npm install
npm run test:complaints
```

---

## Creating an Admin Account

Public registration (`POST /api/auth/register`) always creates `"citizen"` accounts and never accepts an admin role. To seed a municipal admin account securely using environment variables:

1. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (and optionally `ADMIN_NAME`) in `server/.env` or in your shell environment.
2. Run the admin seed script from `server/`:

```bash
cd server
npm run seed:admin
```

3. Log in at `/login` with those admin credentials — admin users are automatically redirected to `/admin`.
