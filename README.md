# Inventory & Order Management System

Full-stack application with FastAPI, React, and MySQL.

## Stack

- Backend: FastAPI + mysql-connector-python
- Frontend: React (Vite) + Axios
- Database: MySQL
- Containerization: Docker + Docker Compose

## Completed Features

### Backend APIs

- Products: create, list, get by id, update, delete
- Customers: create, list, get by id, delete
- Orders: create, list, get by id, delete
- Dashboard: total products/customers/orders + low stock products

### Business Rules

- Unique product SKU and unique customer email (DB constraints + API errors)
- Product quantity cannot be negative (schema validation)
- Orders validate customer/product and stock
- Order creation reduces product stock
- Order deletion restores product stock
- Total order amount calculated by backend

### Frontend

- Dashboard summary page
- Products page: add, view, update, delete, validation/messages
- Customers page: add, view, delete, validation/messages
- Orders page: create order with multiple items, view orders, view order detail, delete order

## Run Locally (without Docker)

### Backend

1. Go to backend folder.
2. Install dependencies:
   - pip install -r requirements.txt
3. Create backend environment file from example:
   - copy .env.example .env
4. Update DB values in .env.
5. Run API:
   - uvicorn app.main:app --host 0.0.0.0 --port 8000

### Frontend

1. Go to frontend folder.
2. Install dependencies:
   - npm install
3. Create frontend environment file from example:
   - copy .env.example .env
4. Run app:
   - npm run dev

## Run with Docker Compose

1. From project root, create environment file:
   - copy .env.example .env
2. Update credentials in .env.
3. Build and run:
   - docker compose up --build
4. Access:
   - Frontend: http://localhost:5173
   - Backend: http://localhost:8000

## Container Files

- backend/Dockerfile
- frontend/Dockerfile
- docker-compose.yml
- backend/.dockerignore
- frontend/.dockerignore
- backend/init.sql

## Deployment Checklist

### Backend (Render/Railway/Fly.io)

- Build backend image from backend/Dockerfile
- Set DB environment variables
- Use managed MySQL instance or hosted DB
- Verify health endpoint: GET /

### Frontend (Vercel/Netlify)

- Set VITE_API_BASE_URL to deployed backend URL
- Build command: npm run build
- Output directory: dist

## Submission Checklist

- GitHub repository URL
- Docker Hub backend image URL
- Live frontend URL
- Live backend URL
