# College Bus Pass Management System

A full-stack web application designed for student transit operations, allowing students to apply for, renew, and print bus passes, while enabling administrators to manage routes, schedules, student registers, and review applications with CSV export reports.

## Tech Stack
- **Frontend:** React.js, Vite, HTML5, CSS3 (Premium Glassmorphism + Responsive print styling)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** JSON Web Tokens (JWT) + custom authorization filters
- **File Handler:** Multer (profiles and PDF/Image ID verification proofs)
- **HTTP Client:** Axios (automatic header token injection interceptors)

---

## Folder Structure
```text
college-bus-pass-system/
│
├── client/
│   ├── src/
│   │   ├── components/       # Navbar, Sidebar, Modal, PassCard
│   │   ├── pages/            # Public, Student and Admin views
│   │   ├── context/          # Auth state, Toast sliding notifications
│   │   ├── services/         # Axios API connection endpoints
│   │   ├── index.css         # CSS Variables, Animations & printing rules
│   │   └── App.jsx
│   └── package.json
│
├── server/
│   ├── config/               # Database Mongoose setup
│   ├── controllers/          # Auth, Student and Admin business logic
│   ├── middleware/           # Auth and Multer uploads filter
│   ├── models/               # User, Route, PassApplication Schemas
│   ├── routes/               # Express routing tables
│   ├── uploads/              # Saved profile pictures and proof files
│   ├── utils/                # Database seeding script (seed.js)
│   ├── server.js             # Main server execution entry point
│   └── package.json
│
└── README.md
```

---

## Setup Instructions

### Prerequisites
1. **Node.js** installed locally.
2. **MongoDB** installed and running on your system, or an active **MongoDB Atlas** URI string.

---

### Step 1: Database Seeding & Backend configuration
1. Open a terminal and navigate to the backend folder:
   ```bash
   cd server
   ```
2. Install server dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables. Rename/create `.env` using `.env.example`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/bus_pass_db
   JWT_SECRET=supersecretjwtkeyforcollegebuspasssystem123!
   ```
4. Seed default routes and the Administrator account:
   ```bash
   npm run seed
   ```
   *This seeds 4 sample routes and an administrator account: **admin@college.edu** with password **admin123**.*

5. Launch the backend development server:
   ```bash
   npm run dev
   ```
   *The backend will boot on port **5000**.*

---

### Step 2: Frontend Client Configuration
1. Open a new terminal and navigate to the frontend folder:
   ```bash
   cd client
   ```
2. Install frontend dependencies:
   ```bash
   npm install
   ```
3. Launch the Vite development server:
   ```bash
   npm run dev
   ```
   *The client will boot on port **3000** (proxied to query backend port 5000).*

---

## Testing & Verifying the Application Workflow

### 1. Student Registration & Application Flow
- Open your browser to `http://localhost:3000`.
- Click **Register** on the navigation bar. Fill out details (Full Name, Roll Number, Department, Phone, Password) and upload an optional profile picture.
- After registration, you are redirected to the **Student Dashboard** showcasing "No Active Bus Pass".
- Click **Apply For Pass**, choose a route (e.g. `R-101`), upload a registrar ID proof image or PDF, select the declarations checklist, and click **Submit**.
- Your dashboard status switches to **Pass Application Pending**. Duplicate applications are restricted.

### 2. Admin Review & Pass Generation
- Log out of the student account or open a new browser instance.
- Click **Log In** and enter admin credentials:
  - **Email:** `admin@college.edu`
  - **Password:** `admin123`
- Inspect the **Admin Dashboard** stats showing 1 Pending Application and route charts.
- Open **Applications** from the Sidebar. Locate your student's request.
- Click **View Doc** to review the uploaded registrar ID proof.
- Click the **Green Approve Checkmark**, add any comments, and click **Confirm**.
- This generates a unique Pass Code (e.g. `BP-20260611-3942`) valid for 180 days.

### 3. Pass Downloading & Printing
- Log back into your student account.
- Your dashboard displays a premium glowing **Active Bus Pass Card** showing route info, timing, name, roll number, remaining validity countdown, and validation QR.
- Click **Print Pass Document**. The screen adapts to display *only* the card (hiding headers and menus), ready for print.
