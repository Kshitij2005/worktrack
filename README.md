# WorkTrack — Employee Task Management System

WorkTrack is a full-stack employee task management web application built with **React**, **Node.js**, **Express**, and **MySQL**. It features JWT-based authentication, Role-Based Access Control (Admin and Employee), dynamic task filtering, and real-time status tracking.

---

## Features

### Authentication & Role-Based Access Control (RBAC)
* Secure login with **bcrypt** password hashing and **JWT** session tokens.
* Protected frontend routes and backend API middleware (`verifyToken`, `requireAdmin`).
* **Admin Role:** Full visibility into team metrics, employee directory management, and task creation, editing, assignment, and deletion.
* **Employee Role:** Personal dashboard summarizing assigned workload and dedicated task view with status updates (`Pending` → `In Progress` → `Completed`).

### Task Management & Validation
* Create, edit, assign, and delete tasks with priority levels (`Low`, `Medium`, `High`) and statuses (`Pending`, `In Progress`, `Completed`).
* Search tasks by title and filter by status or priority.
* Frontend and backend calendar validation restricting due dates to valid dates within the current year (Jan 1 – Dec 31).

---

## Tech Stack

* **Frontend:** React (Vite), React Router DOM, Context API, Custom CSS
* **Backend:** Node.js, Express.js, `mysql2`, `jsonwebtoken`, `bcryptjs`, `dotenv`, `cors`
* **Database:** MySQL (relational schema with foreign-key cascading)

---

## Project Structure

```text
worktrack/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/authMiddleware.js
│   ├── routes/
│   ├── sql/
│   │   ├── schema.sql
│   │   └── seed.js
│   └── server.js
├── frontend/
│   └── src/
│       ├── components/
│       ├── context/AuthContext.jsx
│       ├── pages/
│       ├── services/api.js
│       └── App.jsx
├── .gitignore
└── README.md
```

---

## Local Setup & Installation

### 1. Clone the Repository
```bash
git clone [https://github.com/](https://github.com/)<your-username>/worktrack.git
cd worktrack
```

### 2. Configure MySQL Database
Run the schema script in MySQL to create the `worktrack_db` database and tables:
```bash
mysql -u root -p < backend/sql/schema.sql
```

### 3. Setup Backend
```bash
cd backend
npm install
```

Create a `.env` file inside `backend/`:
```env
PORT=5001
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=worktrack_db
JWT_SECRET=your_super_secret_jwt_key
```

Seed initial users and sample tasks, then start the backend server:
```bash
node sql/seed.js
npm run dev
```

### 4. Setup Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.