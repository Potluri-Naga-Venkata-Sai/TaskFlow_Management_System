# TaskFlow — Smart Task Management System

A polished full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) task management SaaS platform built with clean MVC architecture, real MongoDB authentication, guest recruiter demo access, real-time aggregation analytics, automation agent workflows, Gmail & Calendar scheduling integrations, and automated testing.

---

## 1. Project Overview

TaskFlow helps individuals and teams organize, prioritize, schedule, and monitor tasks from a responsive SaaS dashboard with a refined **Warm Alabaster & Burgundy (Light)** and **Obsidian Wine (Dark)** theme.

## 2. Key Features

### Authentication & Accounts (MongoDB-Backed)
- **Register & Sign In** using zero-dependency Node.js `crypto` (**salted `scrypt` password hashing**, timing-safe comparison, and **HS256 JWT tokens**).
- **One-Click Guest Login (Recruiter Demo)** (`POST /api/auth/guest`): opens a dedicated isolated demo workspace (`guest@taskflow.demo`) and auto-seeds 6 clearly labeled `[Mock Data]` tasks once so reviewers can explore live charts, alerts, and automation without registering.
- **Forgot & Reset Password Flow:** generates a cryptographically random 6-digit reset code stored hashed (SHA-256) in MongoDB with a 15-minute expiration. *(In development mode without SMTP configured, the API returns `devResetCode` with a one-click Autofill helper for end-to-end verification.)*
- **Profile Persistence & Avatar Upload:** display name, role title, and compressed square avatar photo sync to MongoDB via `PUT /api/auth/profile`.
- **Per-User Task Ownership:** tasks created by authenticated users are isolated by `owner`, preventing cross-account access (`403`). Pre-existing unowned legacy tasks remain accessible.

### Core Task Management & Dashboard
- **Full Task CRUD:** create, view (slide-over details), edit, inline status change, one-click completion checkbox, and delete with confirmation dialog.
- **Live SaaS Dashboard:** Total, Pending, In Progress, Completed, and Overdue KPIs, completion donut chart, priority distribution bar chart, recent tasks, and upcoming deadlines — all computed dynamically via a single MongoDB `$facet` aggregation pipeline.
- **Search, Filter, Sort & Pagination:** case-insensitive regex-escaped search, status/priority/overdue/`dueWithinDays` filters, logical priority ranking (`High > Medium > Low`), null-last due date sorting, and server-side pagination.
- **Multiple Views:** Dashboard (`/`), All Tasks (`/tasks`), My Tasks (`/my-tasks`), In Progress (`/in-progress`), Completed (`/completed`), Integrations (`/integrations`), and Settings (`/settings`).
- **Functional Notification Bell:** fetches real overdue and due-soon tasks within the configured alert window directly from MongoDB.
- **Instant Stale-While-Revalidate Caching:** eliminates jarring full-page loading spinners when switching sections.
- **Explicit Mock Data Controls:** load or remove 8 clearly tagged `[Mock Data]` sample tasks anytime.

### Automation Agent & Integrations
- **TaskFlow Agent (`TaskBot`):** built-in rule-based automation assistant supporting:
  - `create a task automatically`
  - `plan sprint for <goal>` (creates 4 structured MongoDB tasks with staggered deadlines)
  - `auto-prioritize overdue` (escalates Low/Medium overdue tasks to `High`)
  - `daily briefing` (real-time prioritized summary)
  - Natural-language task creation with smart keyword priority detection (`bug`, `urgent`, `deadline`, `fix`)
  - `load mock data` / `clear mock data`
- **Automation Rules Panel** (Settings): toggle overdue auto-escalation, smart keyword priority detection, and daily digest briefing toast with a live activity log.
- **Integrations & Scheduling** (`/integrations` & Task Details shortcuts):
  - **Google Calendar:** opens pre-filled Google Calendar event tabs (`GCal`).
  - **`.ics` Calendar Export:** downloads RFC-5545 `.ics` files (single task or full schedule) with configurable `VALARM` reminder lead times (`15m`, `30m`, `1h`, `1d`) for Google, Apple, and Outlook Calendar.
  - **Gmail:** one-click Gmail Compose sharing and a **Smart Email-to-Task Scheduler** that extracts title, priority, and due date from pasted emails.

### UI/UX & Animations
- **Premium Light & Dark Themes** (Burgundy & Warm Alabaster / Obsidian Wine) using Tailwind `darkMode: 'class'`.
- **Shared Animated Backdrop** across both the Login screen and the main authenticated workspace (drifting architectural grid, ambient top-left glow, subtle rising particles).
- **Borderless Animated Login Experience** featuring an interactive 4-stage **MERN Workflow Visualizer**, 6 floating parallax margin data cards, sliding tab pill, 3D card tilt, password strength meter, shimmer CTAs, and error shake micro-interactions.

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 6, JavaScript (ES Modules), React Router DOM 6, Axios, Tailwind CSS 3, Lucide React, Recharts |
| **Backend** | Node.js, Express 4, JavaScript (ES Modules), Mongoose 8, Helmet, CORS, Dotenv, built-in `node:crypto` |
| **Database** | MongoDB Atlas (Mongoose schemas with timestamps & indexes) |
| **Testing** | Vitest, Supertest, `mongodb-memory-server`, Postman collection |
| **Dev Tools** | Git & GitHub, Postman, Code0 VS Code Extension |

## 4. Architecture Diagram

```mermaid
flowchart LR
  User["Browser (React + Vite)"] -->|Axios + Bearer JWT| Express["Express.js API (server/app.js)"]
  Express --> MW["Helmet + CORS + 500KB JSON Limit"]
  MW --> AuthR["/api/auth (authRoutes.js)"]
  MW --> TaskR["/api/tasks (taskRoutes.js)"]
  AuthR --> AuthC["authController.js"]
  TaskR --> TaskC["taskController.js"]
  AuthC --> UserM["User Model"]
  TaskC --> TaskM["Task Model"]
  UserM --> DB["MongoDB Atlas"]
  TaskM --> DB
  AuthC --> ErrMW["errorMiddleware.js"]
  TaskC --> ErrMW
```

## 5. Folder Structure

```text
Task Management System/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/            # AuthBackdrop, WorkflowVisualizer
│   │   │   ├── common/          # AmbientBackground, ConfirmDialog, EmptyState, ErrorMessage, Loader, TaskBot, UserAvatar
│   │   │   ├── dashboard/       # RecentTasks, StatCard, TaskChart
│   │   │   ├── layout/          # MainLayout, Navbar, Sidebar
│   │   │   └── tasks/           # TaskCard, TaskCollectionView, TaskDetails, TaskFilters, TaskForm, TaskTable
│   │   ├── context/             # AuthContext, TaskFlowContext
│   │   ├── hooks/               # useTasks, useTaskStats (SWR cache)
│   │   ├── pages/               # AuthPage, Dashboard, AllTasks, MyTasks, InProgress, Completed, Integrations, Settings
│   │   ├── services/            # api.js (Axios + JWT interceptor), authService.js, taskService.js
│   │   ├── utils/               # integrations.js, mockData.js, taskUtils.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vite.config.js
│   ├── .env.example
│   └── package.json
├── server/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── notFoundMiddleware.js
│   ├── models/
│   │   ├── Task.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── taskRoutes.js
│   ├── tests/taskApi.test.js    # 31 automated API & auth tests
│   ├── utils/
│   │   ├── asyncHandler.js
│   │   └── authUtils.js         # scrypt hashing, HS256 JWT, reset codes
│   ├── app.js
│   ├── server.js
│   ├── vitest.config.js
│   ├── .env.example
│   └── package.json
├── postman/
│   └── TaskFlow.postman_collection.json
├── .gitignore
└── README.md
```

## 6. API Endpoints

Base URL: `http://localhost:5001/api`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | API server status & MongoDB connection state |
| `POST` | `/api/auth/register` | Register a new MongoDB user account |
| `POST` | `/api/auth/login` | Authenticate user and issue JWT |
| `POST` | `/api/auth/guest` | Sign in as isolated Guest Recruiter demo user |
| `GET` | `/api/auth/me` | Return authenticated user profile (`Bearer JWT`) |
| `PUT` | `/api/auth/profile` | Update name, role title, and avatar image (`Bearer JWT`) |
| `POST` | `/api/auth/forgot-password` | Generate hashed 6-digit password reset code |
| `POST` | `/api/auth/reset-password` | Verify code & expiry and update password |
| `GET` | `/api/tasks` | List tasks (search, filter, sort, paginate, overdue/`dueWithinDays`) |
| `GET` | `/api/tasks/stats` | Aggregated KPI counts, completion %, priority distribution, recent & deadlines |
| `GET` | `/api/tasks/:id` | Get a single task by ObjectId |
| `POST` | `/api/tasks` | Create a new task |
| `PUT` | `/api/tasks/:id` | Update task fields with validation |
| `DELETE` | `/api/tasks/:id` | Delete a task by ObjectId |

## 7. Local Setup & Running

### 1. Install dependencies

```bash
npm --prefix server install
npm --prefix client install
```

### 2. Environment variables

Copy the example templates (never commit `.env` files):

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Fill in `server/.env`:

```env
NODE_ENV=development
PORT=5001
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/taskflow?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace-with-a-long-random-secret-string
```

*(Note: Port `5001` is used by default to avoid macOS AirPlay Receiver conflicts on port `5000`.)*

### 3. Run Backend & Frontend (two terminals)

```bash
# Terminal 1 — Backend
npm --prefix server run dev

# Terminal 2 — Frontend
npm --prefix client run dev
```

Open `http://localhost:5173`. Click **Continue as Guest (Recruiter Demo)** for instant demo access or create your own account.

## 8. Testing

### Automated Backend API Tests (Vitest + Supertest + MongoDB Memory Server)

```bash
npm --prefix server test
```

Latest verified run: **31/31 tests passed** (task CRUD, search/filter/sort/pagination, regex escaping, `$facet` dashboard stats, error middleware, register/login, duplicate email `409`, JWT `/me`, profile update, forgot/reset password flow, cross-account task isolation `403`, and idempotent guest recruiter demo seeding).

### Frontend Production Build Check

```bash
npm --prefix client run build
```

### Postman Collection

Import [`postman/TaskFlow.postman_collection.json`](postman/TaskFlow.postman_collection.json) into Postman to test endpoints manually.

## 9. Screenshots

| Login & Live Workflow Visualizer (Light) | Dashboard Overview (Light — Burgundy) |
| :---: | :---: |
| ![TaskFlow Login Light](docs/screenshots/login-light.png) | ![TaskFlow Dashboard Light](docs/screenshots/dashboard-light.png) |

| Dashboard Overview (Dark — Obsidian Wine) | TaskFlow Automation Agent |
| :---: | :---: |
| ![TaskFlow Dashboard Dark](docs/screenshots/dashboard-dark.png) | ![TaskFlow Agent](docs/screenshots/taskflow-agent.png) |

| Gmail & Calendar Integrations | Mobile Responsive Drawer (`390×844`) |
| :---: | :---: |
| ![TaskFlow Integrations](docs/screenshots/integrations.png) | ![TaskFlow Mobile Drawer](docs/screenshots/mobile-drawer.png) |

## 10. Known Limitations

- **Password Reset Email Delivery:** No SMTP server is configured; in non-production environments the API returns `devResetCode` so the complete reset workflow can be tested locally. In production, send the reset code via an email provider (e.g., Nodemailer or Resend) and omit it from the API response.
- **Google Calendar & Gmail Integrations:** Browser-native Google Calendar links, RFC-5545 `.ics` exports (with `VALARM` reminders), Gmail Compose links, and Email-to-Task parsing work with zero API keys; full two-way background sync requires Google Cloud OAuth 2.0 credentials.
- **Browser-Local UI Preferences:** Theme, default layout/sort, items per page, automation toggles, and calendar reminder lead times are stored in `localStorage`.

## 11. AI-Assisted Development Using Code0

> **Integrity Note:** Code0 VS Code Extension review activities must be executed and verified directly by the developer inside Code0. Do **not** mark any row complete until you run the prompt in Code0 and independently verify its findings.

| Activity | Code0 Assistance | Independent Verification | Outcome |
|---|---|---|---|
| Project understanding | To be documented | To be documented | To be documented |
| API review | To be documented | To be documented | To be documented |
| Database review | To be documented | To be documented | To be documented |
| Frontend review | To be documented | To be documented | To be documented |
| Debugging and testing | To be documented | To be documented | To be documented |

### Quick Copy-Paste Code0 Review Prompts

Run each prompt inside the **Code0 VS Code Extension**, verify the suggestions against the codebase/tests, and paste your real outcome into the table above:

1. **Project understanding:** `"Summarize TaskFlow's MERN architecture, auth flow (including Guest Demo), and how data moves from React through Axios, Express, and Mongoose to MongoDB Atlas."`
2. **API review:** `"Review server/routes/ and server/controllers/ for REST conventions, HTTP status codes, input validation, regex safety, and error handling gaps."`
3. **Database review:** `"Review server/models/Task.js, server/models/User.js, and the $facet aggregation in taskController.js for schema constraints, index coverage, and query performance."`
4. **Frontend review:** `"Review client/src/pages/ and client/src/context/ for React hook issues, stale-while-revalidate caching edge cases, Light/Dark contrast, and accessibility."`
5. **Debugging and testing:** `"Review server/tests/taskApi.test.js and suggest any missing edge-case tests for CRUD, stats aggregation, password reset expiry, or cross-user task isolation."`
