# BioBridge - MERN Biogas Marketplace

BioBridge is a MERN stack platform that connects suppliers, biogas plant owners, and customers in one marketplace.

## Stack

- Frontend: React + Vite + Tailwind CSS + React Router + Axios
- Backend: Node.js + Express + MongoDB + Mongoose + JWT auth

## Project Structure

- `backend` - REST API, models, role-based endpoints
- `frontend` - role-based UI, dashboard, marketplace, orders

## Backend Setup

1. Copy `backend/.env.example` to `backend/.env`
2. Update `MONGO_URI` and `JWT_SECRET`
3. Install dependencies and run:
   - `npm install`
   - `npm run dev`

## Frontend Setup

1. Copy `frontend/.env.example` to `frontend/.env`
2. Install dependencies and run:
   - `npm install`
   - `npm run dev`

## Main API Endpoints

- Auth
  - `POST /api/auth/register`
  - `POST /api/auth/login`
- Supplier
  - `POST /api/material/add`
  - `GET /api/material/list`
- Plant
  - `POST /api/products/add`
  - `GET /api/products`
- Orders
  - `POST /api/orders/create`
  - `GET /api/orders`
  - `PATCH /api/orders/:id/status`
- Dashboard
  - `GET /api/dashboard`
- Admin
  - `GET /api/admin/analytics`
