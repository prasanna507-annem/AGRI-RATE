# 🌾 AgriRate — Guntur District, Andhra Pradesh
### Full-Stack Crop Price Monitoring & MSP Compliance Platform

---

## 📁 Project Structure
```
agrirate/
├── backend/       ← Node.js + Express + MongoDB
└── frontend/      ← React + Vite + Tailwind CSS
```

---

## ✅ STEP 1 — Install Node.js (Only once)

1. Go to https://nodejs.org
2. Download the **LTS version** (green button)
3. Install it (click Next → Next → Finish)
4. Verify installation — open VS Code terminal and run:
   ```
   node --version
   ```
   You should see something like: v20.x.x ✅

---

## ✅ STEP 2 — Get your MongoDB Connection String

1. Go to https://cloud.mongodb.com and login
2. Click your Cluster → **Connect**
3. Choose **"Connect your application"**
4. Copy the connection string. It looks like:
   ```
   mongodb+srv://yourname:yourpassword@cluster0.xxxxx.mongodb.net/
   ```

---

## ✅ STEP 3 — Set up the Backend

Open VS Code → Open Terminal (Ctrl + ` backtick)

```bash
# Go into the backend folder
cd agrirate/backend

# Install all backend packages
npm install

# Open the .env file and paste your MongoDB connection string
# Change this line in .env:
# MONGO_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/agrirate_guntur?retryWrites=true&w=majority
```

**Edit the .env file:**
- Open `backend/.env` in VS Code
- Replace `YOUR_USERNAME` with your MongoDB username
- Replace `YOUR_PASSWORD` with your MongoDB password
- Save the file

---

## ✅ STEP 4 — Seed the Database (Fill with sample data)

```bash
# Still inside backend/ folder
npm run seed
```

You should see:
```
✅ MongoDB Connected
✅ Seeded 15 MSP entries
✅ User created: admin (admin)
✅ User created: kpadma (officer)
✅ User created: vravi (volunteer)
✅ Seeded 40 sample reports + alerts
🎉 Seed complete!
```

---

## ✅ STEP 5 — Start the Backend Server

```bash
# Still inside backend/ folder
npm run dev
```

You should see:
```
✅ MongoDB Connected — AgriRate Guntur DB
🚀 Backend running at http://localhost:5000
```

**Keep this terminal open!** ← Very important

---

## ✅ STEP 6 — Set up & Start the Frontend

Open a **NEW terminal** in VS Code (click the + icon in terminal)

```bash
# Go into the frontend folder
cd agrirate/frontend

# Install all frontend packages
npm install

# Start the frontend
npm run dev
```

You should see:
```
VITE v5.x.x  ready in 500ms
➜  Local:   http://localhost:5173/
```

---

## ✅ STEP 7 — Open in Browser

Open your browser and go to:
```
http://localhost:5173
```

You will see the AgriRate login page! 🎉

---

## 🔑 Login Credentials

| Role      | Username  | Password    |
|-----------|-----------|-------------|
| Admin     | admin     | admin123    |
| Officer   | kpadma    | officer123  |
| Volunteer | vravi     | vol123      |

---

## 🔄 How to Run Every Time (After Setup)

You need **2 terminals open**:

**Terminal 1 — Backend:**
```bash
cd agrirate/backend
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd agrirate/frontend
npm run dev
```

Then open: http://localhost:5173

---

## 🗂️ What Each File Does

### Backend
| File | Purpose |
|------|---------|
| `server.js` | Starts the server, connects to MongoDB |
| `models/User.js` | User database structure |
| `models/PriceReport.js` | Price report database structure |
| `models/Alert.js` | Alert database structure |
| `models/MSP.js` | MSP prices database structure |
| `controllers/authController.js` | Login, logout, register logic |
| `controllers/reportController.js` | Create, read, verify, delete reports |
| `controllers/alertController.js` | Read and update alerts |
| `middleware/auth.js` | Checks if user is logged in + role check |
| `services/alertService.js` | Auto-creates alerts when price < MSP |
| `scripts/seed.js` | Fills database with sample Guntur data |

### Frontend
| File | Purpose |
|------|---------|
| `src/App.jsx` | Main app with all page routes |
| `src/context/AuthContext.jsx` | Manages who is logged in |
| `src/api/axios.js` | Talks to the backend API |
| `src/components/Layout.jsx` | Sidebar + TopBar shown on all pages |
| `src/pages/Login.jsx` | Login page |
| `src/pages/Dashboard.jsx` | Main dashboard with charts |
| `src/pages/PriceEntry.jsx` | Form to submit new price reports |
| `src/pages/Records.jsx` | Table of all price reports |
| `src/pages/Alerts.jsx` | Manage MSP violation alerts |
| `src/pages/MSPReference.jsx` | View all MSP prices |
| `src/pages/Analytics.jsx` | Charts and statistics |
| `src/pages/ReportGenerator.jsx` | Export PDF / CSV reports |
| `src/pages/UserManagement.jsx` | Admin: manage users |

---

## ❓ Troubleshooting

**"Cannot connect to MongoDB"**
→ Check your MONGO_URI in backend/.env
→ Make sure your MongoDB Atlas IP whitelist includes 0.0.0.0/0

**"npm: command not found"**
→ Node.js is not installed. Go to Step 1.

**Frontend shows blank page**
→ Make sure backend is running in another terminal
→ Check browser console for errors (F12)

**Port already in use**
→ Kill existing processes: `npx kill-port 5000` or `npx kill-port 5173`
