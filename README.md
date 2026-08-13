# Smart Udhar Manager

A full-stack web application for small retail shops to manage customers, inventory, sales, payments, and udhar (credit) in one place.

## Features

* User registration and login
* Customer management
* Product and inventory management
* Sales recording
* Automatic udhar calculation
* Payment collection and tracking
* Customer transaction history
* Dashboard with business overview
* Low-stock monitoring
* MongoDB Atlas database integration

## Tech Stack

* **Frontend:** React, Vite, Tailwind CSS
* **Backend:** Node.js, Express.js
* **Database:** MongoDB Atlas
* **Authentication:** JWT
* **Development:** VS Code, Git, GitHub

## Project Structure

```text
smart-udhar-app/
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   └── package.json
│
├── .gitignore
└── README.md
```

## How to Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/avhixcloud/smart-udhar-app.git
cd smart-udhar-app
```

### 2. Backend Setup

```bash
cd backend
npm install
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

Create a `.env` file inside `backend/` using the provided `.env.example` as a reference.

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on:

```text
http://localhost:5173
```

## Important Security Note

Do not upload the real `backend/.env` file to GitHub.

Keep MongoDB credentials, JWT secrets, and other private configuration values inside `.env`.

## Main Application Flow

```text
Login/Register
      ↓
Dashboard
      ↓
Customers / Inventory
      ↓
Add Sale
      ↓
Paid Amount + Udhar
      ↓
Payment Collection
      ↓
Updated Customer Balance
```

## Project Purpose

Smart Udhar Manager is designed to help small shop owners replace manual registers with a simple digital system for tracking inventory, customers, sales, and credit transactions.

## Repository

GitHub: https://github.com/avhixcloud/smart-udhar-app
