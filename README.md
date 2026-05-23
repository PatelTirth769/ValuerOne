# 🚀 ValueRone - Quick Start & Setup Guide

Welcome to **ValueRone**! This clean, focused guide outlines the exact steps needed to configure, initialize, and run the application.

The project consists of:
- **`server/`**: A Node.js & Express backend using a MySQL database.
- **`client/`**: An Angular 18 frontend dashboard.

---

## 🛠️ Prerequisites

Before you start, make sure you have the following installed on your machine:

1. **Node.js (LTS Version - v18 or v20+ recommended)**
   - Download: [nodejs.org](https://nodejs.org/)
   - Verify installation:
     ```bash
     node -v
     npm -v
     ```
2. **MySQL Database Server**
   - **Windows (Recommended):** Install and run [XAMPP](https://www.apachefriends.org/) (ensure Apache and MySQL modules are started).
   - **Alternative:** Install MySQL Community Server or WampServer.

---

## 🚀 Step-by-Step Setup

### Step 1: Install Dependencies

Do **not** copy the `node_modules` folders from another machine. Run a fresh installation to ensure correct compilation of native modules (such as `bcrypt`):

1. **Install Backend Dependencies:**
   ```bash
   cd server
   npm install
   ```

2. **Install Frontend Dependencies:**
   Open a separate command prompt or terminal window, then run:
   ```bash
   cd client
   npm install
   ```

---

### Step 2: Configure Environment Variables (`.env`)

A pre-configured `.env` file is already supplied directly in the `server/` folder. You do **not** need to create or copy it from any template.

Simply open the existing `server/.env` file and adjust the MySQL credentials to match your local setup:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password  # If using XAMPP, leave this blank (DB_PASSWORD=)
DB_NAME=ValuationDB
```

---

### Step 3: Automatically Initialize the MySQL Database

ValueRone includes an automated utility script that creates the database and sets up all required authentication and valuer tables instantly.

1. Ensure your local **MySQL Server** is running (e.g., via the XAMPP Control Panel).
2. Inside your `server/` terminal window, execute:
   ```bash
   npm run setup:all
   ```
   *This command runs the database and table creation scripts automatically (`setup_db.js`, `setup_auth_db.js`, `setup_valuer_db.js`).*

---

### Step 4: Run the Application

You must keep both the backend and frontend servers running concurrently.

#### 1. Start the Backend Server:
Inside the `server/` directory terminal, run:
```bash
npm start
```
*If successful, you will see `Server running on port 5000`.*

#### 2. Start the Frontend Dashboard:
In your separate terminal window inside the `client/` directory, run:
```bash
npm start
```
*Once compiled, open your web browser and navigate to:*
👉 **[http://localhost:4200](http://localhost:4200)**

---

## 🔍 Troubleshooting Common Setup Errors

If you experience any issues while starting the server, check the console output and apply the matching fix:

* **Error: `connect ECONNREFUSED 127.0.0.1:3306`**
  - *Cause:* Local MySQL service is not running.
  - *Fix:* Start MySQL inside your XAMPP or local service manager.

* **Error: `Access denied for user 'root'@'localhost'`**
  - *Cause:* The database password in `server/.env` does not match your MySQL password.
  - *Fix:* Edit `server/.env` and update `DB_PASSWORD`. For XAMPP, the default password is empty (`DB_PASSWORD=`).

* **Error: `Unknown database 'ValuationDB'`**
  - *Cause:* The database tables have not been created yet.
  - *Fix:* Stop the backend server and run `npm run setup:all` inside the `server/` folder.

* **Error: `EADDRINUSE: address already in use :::5000`**
  - *Cause:* Another process or terminal is already running a backend server on port 5000.
  - *Fix:* Close the other terminal running the server, or change the `PORT` inside `server/.env`.
