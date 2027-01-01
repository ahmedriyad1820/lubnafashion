# Lubna E-Commerce — Full-Stack React & MongoDB App

An e-commerce platform built with React, Vite, Node.js, Express, and MongoDB.

---

## 🚀 Quick Start (Single Command)

To install dependencies and start both the Express backend and React frontend concurrently:

### 1. Install Dependencies
```bash
npm run install:all
```
*(or run `npm install` in the root, `server/`, and `client/` directories)*

### 2. Run Full App (Frontend + Backend)
```bash
npm run run:full
```

This starts:
- 🌐 **Client (React + Vite)** on `http://localhost:5173`
- ⚙️ **Server (Express + MongoDB)** on `http://localhost:5000`

---

## 🍃 MongoDB Configuration

The backend is preconfigured in `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/lubna_ecomm
CLIENT_URL=http://localhost:5173
```

### Option A: Local MongoDB
Ensure your local MongoDB daemon is running:
```bash
# macOS with Homebrew
brew services start mongodb-community
```

### Option B: MongoDB Atlas (Cloud)
In `server/.env`, replace `MONGODB_URI` with your connection string:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/lubna_ecomm?retryWrites=true&w=majority
```

> **Note:** If MongoDB is offline, the app automatically switches to an in-memory sample catalog without crashing, allowing immediate testing and development.

---

## 📦 Scripts Overview

| Command | Action |
| --- | --- |
| `npm run run:full` | Concurrently runs both backend server and React client with color-coded logging |
| `npm run server` | Starts only the Express server with nodemon |
| `npm run client` | Starts only the Vite React dev server |
| `npm run install:all` | Installs root, server, and client npm dependencies |
| `npm run build:client`| Builds optimized production frontend bundle |

---

## 🔗 Key Endpoints

- **Health Check & DB status:** `GET http://localhost:5000/api/health`
- **Product Catalog:** `GET http://localhost:5000/api/products`
- **Category Filter:** `GET http://localhost:5000/api/products?category=Abayas`
- **Search Products:** `GET http://localhost:5000/api/products?search=silk`
- **Seed Products:** `POST http://localhost:5000/api/products/seed`
