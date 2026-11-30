# Student Innovation Crowdfunding Platform

A runnable MERN + Python FastAPI starter implementation with three roles:
- Creator (student)
- Contributor (fund provider)
- Administrator

## Requirements
- Node.js 18+
- Python 3.10+
- MongoDB Atlas or local MongoDB

## 1. Configure MongoDB
Create a MongoDB database and copy its connection string. In `backend/.env`, set `MONGO_URI`.
Never commit `.env` files or share database credentials.

## 2. Start the backend
```bash
cd backend
copy .env.example .env
npm install
npm run dev
```
On macOS/Linux use `cp .env.example .env` instead of `copy`.
Backend: http://localhost:5000
Health check: http://localhost:5000/api/health

## 3. Start the frontend (new terminal)
```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```
Frontend: http://localhost:5173

## 4. Start the ML service (new terminal)
```bash
cd ml-service
py -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python -m uvicorn main:app --reload --port 8000
```
On macOS/Linux activate with `source venv/bin/activate`.
ML docs: http://127.0.0.1:8000/docs

Keep all three terminals running.

## First administrator
Register a user normally. To make that account an administrator for local development, use MongoDB Compass/Atlas:
1. Open the `users` collection.
2. Find the user by email.
3. Change `role` to `admin`.
4. Log out and log in again.

Do not expose a public admin-registration option.

## Implemented MVP
- JWT login and registration with bcrypt password hashing
- Role-based Creator, Contributor and Admin navigation
- Creator project submission and project status management
- Admin project approval/rejection
- Contributor explore/search/filter and project details
- Contribution records and funding progress (development demo mode)
- Project comments and creator replies
- Creator project updates
- Contributor feedback and creator responses
- In-app notifications
- ML recommendation, risk scoring and funding analytics endpoints
- MongoDB models with references and timestamps

## Payment note
The contribution endpoint is explicitly a **development simulation**. It must not be used to collect real money.
To accept real payments, configure Razorpay test/live credentials, create orders on the backend, verify Razorpay signatures/webhooks on the backend, and only then mark a contribution successful. Never store card numbers or CVVs.

## Important
This is a complete runnable educational MVP, not a production financial platform. Before public deployment add email verification, password reset, secure file/object storage, audit logs, stronger rate limits, payment gateway verification, moderation/reporting workflows, automated tests, and deployment secrets management.
