# 🚀 Vendor Portal - Complete Setup & Launch Guide

This guide will walk you through setting up and launching both the backend and frontend of the Vendor Portal application.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **MySQL** (v8.0 or higher) - [Download](https://dev.mysql.com/downloads/mysql/)
- **npm** or **yarn** - Comes with Node.js
- **Git** - [Download](https://git-scm.com/downloads)

### Verify Installation

```powershell
# Check Node.js version
node --version

# Check npm version
npm --version

# Check MySQL
mysql --version

# Check Git
git --version
```

## 🔧 Initial Setup

### 1. Clone the Repository

```powershell
git clone <repository-url>
cd Vendor-Portal
```

### 2. Database Setup

#### Start MySQL Server

**Windows (PowerShell):**
```powershell
# Start MySQL service
net start MySQL80

# Or if using MySQL 8.0
Start-Service MySQL80
```

#### Create Database

```powershell
# Login to MySQL
mysql -u root -p

# In MySQL prompt, create database:
CREATE DATABASE vendor_portal;
EXIT;
```

Alternatively, create it directly:
```powershell
mysql -u root -p -e "CREATE DATABASE vendor_portal;"
```

## 🔙 Backend Setup & Launch

### Step 1: Navigate to Backend Directory

```powershell
cd backend
```

### Step 2: Install Dependencies

```powershell
npm install
```

This will install all required packages including:
- Express.js
- Prisma ORM
- TypeScript
- JWT authentication
- And all other dependencies

### Step 3: Configure Environment Variables

Create a `.env` file in the `backend` directory:

```powershell
# Create .env file
New-Item -Path .env -ItemType File -Force
```

Add the following configuration to `.env`:

```env
# Database Configuration
DATABASE_URL="mysql://root:YOUR_MYSQL_PASSWORD@localhost:3306/vendor_portal"

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-min-32-chars
JWT_EXPIRES_IN=24h
REFRESH_TOKEN_EXPIRES_IN=7d

# Server Configuration
NODE_ENV=development
PORT=8000

# CORS Configuration (comma-separated origins)
CORS_ORIGIN=http://localhost:5173,http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# File Upload Configuration
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads

# Optional Services (for future use)
REDIS_URL=redis://localhost:6379
RABBITMQ_URL=amqp://localhost:5672
```

**Important:** Replace `YOUR_MYSQL_PASSWORD` with your actual MySQL root password.

### Step 4: Initialize Database Schema

```powershell
# Generate Prisma Client
npx prisma generate

# Push schema to database
npx prisma db push
```

### Step 5: Seed Database (Create Admin User)

```powershell
# Run seed script to create admin user
npm run seed:admin
```

This creates the default admin account:
- **Email:** `admin@vendor-nexus.demo`
- **Password:** `Admin123!`

### Step 6: Launch Backend Server

```powershell
# Development mode (with hot reload)
npm run dev
```

**Expected Output:**
```
[Server] Server is running on http://localhost:8000
[Database] Database connected successfully
[Prisma] Prisma Client initialized
```

The backend API is now running on **http://localhost:8000**

### Alternative: Production Mode

```powershell
# Build for production
npm run build

# Start production server
npm start
```

## 🎨 Frontend Setup & Launch

### Step 1: Navigate to Frontend Directory

Open a **NEW TERMINAL** (keep backend running) and navigate to frontend:

```powershell
cd frontend
```

### Step 2: Install Dependencies

```powershell
npm install
```

This installs all frontend packages including:
- React
- Vite
- Tailwind CSS
- Three.js
- Framer Motion
- And all other dependencies

### Step 3: Configure Environment (Optional)

The frontend is pre-configured to connect to `http://localhost:8000`. If you need to change the API URL, create a `.env` file:

```powershell
# Create .env file
New-Item -Path .env -ItemType File -Force
```

Add configuration:
```env
VITE_API_BASE_URL=http://localhost:8000
```

### Step 4: Launch Frontend Development Server

```powershell
npm run dev
```

**Expected Output:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

The frontend application is now running on **http://localhost:5173**

### Step 5: Access the Application

Open your browser and navigate to:
```
http://localhost:5173
```

## 🔑 Login Credentials

### Admin Account
- **Email:** `admin@vendor-nexus.demo`
- **Password:** `Admin123!`

### Test Vendor Account (if seeded)
- **Email:** `test1234@gmail.com`
- **Password:** `vendor123`

## 📊 Verify Everything is Working

### 1. Check Backend API

Open browser or use curl:
```powershell
# Test API health
curl http://localhost:8000/api/health

# Or open in browser
start http://localhost:8000/api/health
```

### 2. Check Frontend

- Navigate to `http://localhost:5173`
- You should see the login page with galaxy background
- Try logging in with admin credentials

### 3. Check Database

```powershell
# Open Prisma Studio to browse database
npx prisma studio
```

This opens a GUI at `http://localhost:5555` to view your database.

## 🛑 Stopping the Application

### Stop Frontend
In the frontend terminal, press:
```
Ctrl + C
```
Confirm with `Y` if prompted.

### Stop Backend
In the backend terminal, press:
```
Ctrl + C
```
Confirm with `Y` if prompted.

## 🔄 Restarting the Application

You only need to restart the servers (database stays running):

### Terminal 1 (Backend):
```powershell
cd backend
npm run dev
```

### Terminal 2 (Frontend):
```powershell
cd frontend
npm run dev
```

## 🐛 Troubleshooting

### Backend Won't Start

**Issue:** Port 8000 already in use
```powershell
# Find process using port 8000
netstat -ano | findstr :8000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F

# Or change port in backend/.env
PORT=8001
```

**Issue:** Database connection failed
- Verify MySQL is running: `Get-Service MySQL80`
- Check credentials in `.env` file
- Ensure database exists: `mysql -u root -p -e "SHOW DATABASES;"`

**Issue:** Prisma errors
```powershell
# Regenerate Prisma Client
npx prisma generate

# Reset database (WARNING: deletes all data)
npx prisma db push --force-reset
```

### Frontend Won't Start

**Issue:** Port 5173 already in use
```powershell
# Kill process on port 5173
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

**Issue:** Cannot connect to backend
- Verify backend is running on port 8000
- Check browser console for CORS errors
- Verify `CORS_ORIGIN` in backend `.env` includes `http://localhost:5173`

**Issue:** Module not found errors
```powershell
# Delete node_modules and reinstall
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
```

### Database Issues

**Issue:** MySQL won't start
```powershell
# Check MySQL service status
Get-Service MySQL80

# Start MySQL service
Start-Service MySQL80

# If service doesn't exist, reinstall MySQL
```

**Issue:** Access denied for user 'root'
- Reset MySQL root password
- Update `DATABASE_URL` in backend `.env`

## 📦 Production Build

### Build Frontend for Production

```powershell
cd frontend
npm run build
```

This creates optimized files in `frontend/dist/`

### Build Backend for Production

```powershell
cd backend
npm run build
```

This compiles TypeScript to JavaScript in `backend/dist/`

### Preview Production Build

```powershell
cd frontend
npm run preview
```

## 🔧 Development Tools

### Prisma Studio (Database GUI)
```powershell
cd backend
npx prisma studio
```
Access at: `http://localhost:5555`

### View Backend Logs
```powershell
cd backend
Get-Content -Path "logs/combined.log" -Tail 50 -Wait
```

### Frontend Build Analysis
```powershell
cd frontend
npm run build -- --mode analyze
```

## 📚 Additional Commands

### Backend Commands
```powershell
npm run dev          # Start development server
npm run build        # Build for production
npm start            # Start production server
npm run lint         # Lint code
npm test             # Run tests
npm run seed:admin   # Create admin user
```

### Frontend Commands
```powershell
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Lint code
```

## 🎯 Quick Start Summary

**One-time setup:**
```powershell
# 1. Create database
mysql -u root -p -e "CREATE DATABASE vendor_portal;"

# 2. Setup backend
cd backend
npm install
# Create .env file with database credentials
npx prisma generate
npx prisma db push
npm run seed:admin

# 3. Setup frontend
cd ../frontend
npm install
```

**Every time you work:**
```powershell
# Terminal 1: Start backend
cd backend
npm run dev

# Terminal 2: Start frontend
cd frontend
npm run dev

# Open browser: http://localhost:5173
```

## 🆘 Need Help?

- Check the main [README.md](./README.md) for architecture details
- Review API endpoints in the backend `src/routes/` folder
- Check browser console for frontend errors
- Check `backend/logs/` for server errors

---

**Happy Coding! 🚀**

If you encounter any issues not covered here, please check the main README or create an issue in the repository.
