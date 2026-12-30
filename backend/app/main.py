from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import check_db_connection

app = FastAPI(
    title="SikhoDost API",
    description="Backend API for the SikhoDost Learning & Exam Preparation Platform",
    version="0.1.0",
)

# Allow our Next.js frontend (localhost:3000) to communicate with this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root() -> dict[str, str]:
    return {"message": "Welcome to SikhoDost API!"}


@app.get("/api/health")
def health_check() -> dict[str, str]:
    return {
        "status": "ok",
        "service": "sikhodost-backend",
        "version": "0.1.0",
    }


@app.get("/api/health/db")
def db_health_check() -> dict[str, str]:
    try:
        check_db_connection()
        return {"status": "ok", "database": "connected"}
    except Exception as e:
        return {"status": "error", "database": str(e)}