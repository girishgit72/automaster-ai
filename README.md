# AutoMaster AI — Phase 1

Phase 1 delivers a working application foundation:
- React + TypeScript + Vite frontend
- Python FastAPI backend
- MySQL as the source of truth for users, courses and progress
- MongoDB for tutor conversation records
- OpenAI Responses API integration (server-side only)
- JWT authentication, bcrypt password hashing, profile update and account deletion
- Per-user progress isolation

## Requirements
- Python 3.11+
- Node.js 20+
- MongoDB 6+ for tutor conversation history
- MySQL 8+ when using MySQL instead of the default local SQLite database
- An OpenAI API key and API billing/credits enabled to use the AI tutor

## A. Create database (MySQL only)
In MySQL Workbench:
```sql
CREATE DATABASE automaster_ai
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

## B. Backend
Open a VS Code terminal:
```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```
The example `.env` uses SQLite by default, so local development does not require
MySQL. To use MySQL, set `DATABASE_URL` to your MySQL username, password, host,
and database. Set `MONGODB_URL` to your local or Atlas MongoDB URI, and add your
OpenAI API key to activate the tutor.

Start the API:
```powershell
uvicorn app.main:app --reload
```
API docs: http://localhost:8000/docs
Health check: http://localhost:8000/health

If PowerShell blocks venv activation, run:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.venv\Scripts\Activate.ps1
```

## C. Frontend
Open a second VS Code terminal:
```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```
Open http://localhost:5173

## D. Test the first release
1. Register a new account.
2. Sign out and sign back in.
3. Confirm the dashboard shows your own account.
4. Update your display name in Profile.
5. Send a test message from AI Tutor.
6. Check `/docs` for protected endpoints.
7. Register a second account and confirm its progress starts at zero.

## Security notes
- Never put the OpenAI key in `frontend/.env` or any `VITE_` variable.
- Never commit `.env`; `.gitignore` excludes it.
- Passwords are hashed; raw passwords are never stored.
- All progress queries are scoped to the authenticated user ID.
- Account deletion removes relational user data and that user's MongoDB tutor history.
- This is a development foundation. Before public deployment, add Alembic migrations, email verification, refresh-token rotation, rate limiting, HTTPS, backups, monitoring, audit logging and automated tests.
- Do not run learner Python code inside FastAPI. Phase 5 will use a separately isolated execution sandbox.
