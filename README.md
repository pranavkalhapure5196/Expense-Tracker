# ExpenseTracker — Full-Stack Personal Finance App

A full-stack MERN (MongoDB, Express, React, Node.js) application for tracking income, expenses, monthly category budgets, and financial analytics.

## Features

- **Authentication:** JWT-based registration, login, protected routes, and password updates (`bcryptjs`).
- **Dashboard:** Real-time balance, monthly income/expense summary cards, 6-month cash flow bar chart, and category spending pie chart.
- **Transactions:** Full CRUD (create, edit, delete) with search, type/category filters, and server-side pagination.
- **Budgets:** Set monthly spending limits per expense category with progress bars and overspend alerts.
- **Analytics:** Monthly savings rate, top spending category, and detailed category breakdown.
- **Profile Settings:** Update display name, preferred currency (`USD`, `EUR`, `GBP`, `INR`, `JPY`, `CAD`, `AUD`), and password.

## Tech Stack

- **Frontend:** React 18, Vite, React Router, Tailwind CSS, Recharts, Axios, React Hot Toast, React Icons
- **Backend:** Node.js, Express, MongoDB, Mongoose, JSON Web Tokens (JWT), bcryptjs

## Project Structure

```
├── client/          # React + Vite frontend
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       └── utils/
└── server/          # Express + MongoDB backend
    └── src/
        ├── config/
        ├── controllers/
        ├── middleware/
        ├── models/
        ├── routes/
        └── utils/
```

## Getting Started

### Prerequisites

- Node.js (v18+)
- MongoDB running locally on `mongodb://localhost:27017` (or a MongoDB Atlas URI)

### 1. Setup Backend

```bash
cd server
npm install
cp .env.example .env
# Edit .env with your MONGO_URI and JWT_SECRET
npm run dev
```

### 2. Setup Frontend

```bash
cd client
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.
