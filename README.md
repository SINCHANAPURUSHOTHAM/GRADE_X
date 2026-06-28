# Gradex — University Grading Management System

Gradex is a production-ready, high-fidelity University Grading Management System built on the MERN stack with TypeScript. The application incorporates a clean MVC backend architecture, responsive obsidian-glassmorphic frontend dashboards, role-based access controls, automated academic SGPA/CGPA evaluation engines, dynamic PDF transcript compilers, and robust end-to-end Selenium and integration testing suites.

---

## Key Features

1. **Role-Based Authentication**: Secure JWT-based registration and login flows with password hashing via `bcryptjs` restricting interfaces to **Admin**, **Faculty**, or **Student** privileges.
2. **Academic Math Calculator Engine**: Automated grade boundary calculations (converting scores to grades like O, A+, B, F) and math aggregations for **SGPA** (Semester Grade Point Average) and **CGPA** (Cumulative Grade Point Average).
3. **Dynamic PDF Transcript Compiler**: Dynamic, authenticated PDF transcript generation utilizing `pdfkit` representing historical credits and GPA aggregates, printable directly in the student cabinet.
4. **Attendance & Marks Grids**: Simple faculty spreadsheet grids enabling instructors to record class attendance, enter assessment component marks (Internal, Mid-term, Practical, End-sem), and run grade calculators.
5. **Obsidian-Glassmorphic Responsive UI**: Beautiful dark theme frontend styling utilizing high-end CSS variables, backdrop blurs, glow points, card elevations, and hover transitions.
6. **Cross-Browser Automated E2E Testing**: Selenium WebDriver configurations testing flow operations across Google Chrome, Mozilla Firefox, and Microsoft Edge in headless mode.

---

## Directory Structure

```text
gradex/
├── backend/
│   ├── src/
│   │   ├── config/             # Database connection logic
│   │   ├── controllers/        # MVC Business Logic controllers
│   │   ├── middlewares/        # Auth, validator, and global error interceptors
│   │   ├── models/             # Mongoose Schemas & type-safe structures
│   │   ├── routes/             # REST routing blueprints
│   │   ├── utils/              # Math calculators & PDF transcript generators
│   │   ├── tests/              # Jest unit & integration tests
│   │   ├── app.ts              # Express App setup
│   │   └── server.ts           # DB hook & listening port bootloader
│   ├── tsconfig.json           # TS rules
│   ├── package.json            # Packages list
│   └── Dockerfile              # Multi-stage Docker config
│
├── frontend/
│   ├── src/
│   │   ├── components/         # Reusable UI widgets & Sidebars
│   │   ├── context/            # Auth & Notification contexts
│   │   ├── layouts/            # Responsive viewport frames
│   │   ├── pages/              # Admin, Faculty, & Student pages
│   │   ├── services/           # Axios HTTP client with JWT interceptors
│   │   ├── types/              # TS Typings index
│   │   ├── App.tsx             # Route maps
│   │   ├── main.tsx            # React bundle binder
│   │   └── index.css           # Obsidian-glass design styling
│   ├── package.json            # Packages list
│   └── Dockerfile              # static Nginx hosting Dockerfile
│
├── e2e-tests/
│   ├── src/
│   │   └── gradex.test.ts      # Selenium E2E test scenarios
│   ├── jest.config.ts          # Jest config
│   ├── tsconfig.json           # TS rules
│   └── package.json            # Selenium dependencies
│
├── docker-compose.yml          # Local container orchestrator
└── database-schema.md          # ER Model & Sequence diagrams
```

---

## Seeded Test Credentials

To bootloader sample records, run the database seed script (detailed in local setup instructions below). This seeds the following test accounts:

| User Role | Email Address | Password | Metadata |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@gradex.edu` | `admin123` | Master control rights |
| **Faculty** | `prof.smith@gradex.edu` | `faculty123` | Dept: CSE, Dr. John Smith |
| **Faculty** | `prof.doe@gradex.edu` | `faculty123` | Dept: ECE, Prof. Mary Doe |
| **Student** | `david.lee@gradex.edu` | `student123` | Roll: CSE-2026-001, David Lee (CSE) |
| **Student** | `jane.watson@gradex.edu` | `student123` | Roll: ECE-2026-002, Jane Watson (ECE) |

---

## API Endpoints List

All routes are prefix-mapped under `/api/v1` and secured with JWT access headers:

### Authentication
* `POST /auth/login` — Login credentials, returns JWT token & user object.
* `GET /auth/me` — Fetches active profile (resolving detailed Faculty/Student entities).

### Administrative Management (Admin Only)
* `GET | POST /departments` — Manage campus departments (e.g. CSE, ECE).
* `GET | PUT | DELETE /departments/:id` — CRUD operations for departments.
* `GET | POST /semesters` — Create semester parameters & customize grading rules.
* `GET | PUT | DELETE /semesters/:id` — CRUD operations for semesters.
* `PUT /semesters/:id/activate` — Sets target semester as Active, resetting others.
* `GET | POST /faculty` — Register faculty credentials & designation records.
* `GET | PUT | DELETE /faculty/:id` — CRUD operations for faculty.
* `GET | POST /students` — Register student credentials & roll numbers.
* `GET | PUT | DELETE /students/:id` — CRUD operations for students.
* `GET | POST /courses` — Build courses catalogue & assign instructors.
* `GET | PUT | DELETE /courses/:id` — CRUD operations for courses.
* `GET | POST /enrollments` — Enroll students in specific course credits.
* `DELETE /enrollments/:id` — Revoke student course enrollment.

### Attendance & Evaluation Ledger (Faculty & Admin)
* `POST /attendance` — Log single student attendance status.
* `POST /attendance/bulk` — Batch upload daily attendance sheet.
* `GET /attendance/sheet` — Pull class logs grid for a course on a date.
* `POST /marks` — Log single component marks obtained.
* `POST /marks/bulk` — Batch upload component marks (Internal, Mid-sem, Practical, End-sem).
* `GET /marks/course` — Fetch course ledger sheet.
* `POST /marks/publish` — Run the grade compiler, finalize letter grades, update Completed statuses, and recalculate SGPAs/CGPAs.

### Student Portal Views (Students & Admin/Faculty reads)
* `GET /attendance/student/:studentId` — Pull global and course attendance percentages.
* `GET /marks/student/:studentId` — Pull score card details.
* `GET /students/:id/transcript` — Compile academic history and download official PDF transcript.
* `GET /notifications` — Pull notifications panel.
* `PUT /notifications/:id/read` — Mark notifications as read.

---

## Local Setup Instructions

### Prerequisites
* Node.js (v20+ recommended)
* MongoDB (running locally on port 27017 or Atlas URI)

### 1. Database Setup & Seeding
Navigate to the backend directory, install packages, establish environmental configurations, and seed:
```bash
cd backend
npm install
npm run seed
```
*(The seed command clears previous data and populates the database with our standard credentials, semesters, courses, and sample logs).*

### 2. Start the Backend API Server
Start the development server in watch mode:
```bash
npm run dev
```
*(The API server will listen on port 5000: `http://localhost:5000`)*

### 3. Start the Frontend App
Navigate to the frontend directory, install packages, and boot up Vite:
```bash
cd ../frontend
npm install
npm run dev
```
*(The React application will open on port 5173: `http://localhost:5173`)*

---

## Execution of Automated Tests

### 1. Jest Unit & Integration Tests (Backend)
Test grading math calculations and REST controllers:
```bash
cd backend
npm test
```

### 2. Selenium E2E Webdriver Tests (Cross-Browser)
Ensure both **backend server** (`localhost:5000`) and **frontend server** (`localhost:5173`) are running.
Then run E2E scenarios:
```bash
cd e2e-tests
npm install
# To run in Chrome (default)
npm test
# To run in Firefox
cross-env BROWSER=firefox npm test
# To run in Edge
cross-env BROWSER=edge npm test
```

---

## Docker Compose Spin-up

To spin up the entire application locally including a containerized MongoDB database in one click:
```bash
docker-compose up --build
```
* **Frontend Access**: `http://localhost:80`
* **Backend API Gateway**: `http://localhost:5000`
* **MongoDB Instance**: `localhost:27017`
