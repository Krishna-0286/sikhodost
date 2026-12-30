import os
from groq import Groq

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.database import Base, engine, get_db, check_db_connection
from app import models, schemas, auth

# Automatically create tables in Supabase if they don't exist yet
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SikhoDost API",
    description="Backend API for the SikhoDost Learning & Exam Preparation Platform",
    version="0.1.0",
)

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


@app.post("/api/auth/signup", response_model=schemas.TokenResponse, status_code=status.HTTP_201_CREATED)
def signup(payload: schemas.UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(models.User).filter(models.User.email == payload.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists.",
        )

    new_user = models.User(
        full_name=payload.full_name,
        email=payload.email,
        hashed_password=auth.hash_password(payload.password),
        target_exam=payload.target_exam,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = auth.create_access_token({"sub": str(new_user.id), "email": new_user.email})
    return {"access_token": token, "token_type": "bearer", "user": new_user}


@app.post("/api/auth/login", response_model=schemas.TokenResponse)
def login(payload: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == payload.email).first()
    if not user or not auth.verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    token = auth.create_access_token({"sub": str(user.id), "email": user.email})
    return {"access_token": token, "token_type": "bearer", "user": user}

@app.post("/api/ai/ask", response_model=schemas.AIQuestionResponse)
def ask_ai_tutor(payload: schemas.AIQuestionRequest):
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="GROQ_API_KEY is not configured in backend/.env",
        )

    try:
        client = Groq(api_key=api_key)
        system_prompt = (
            "You are SikhoDost, a friendly, encouraging AI teacher and study buddy "
            "for Indian SSC exam aspirants (CGL, CHSL, MTS, GD, CPO). "
            f"The student is asking a {payload.subject} question. "
            "Explain the answer clearly, step-by-step, in simple plain English. "
            "When helpful, include a quick exam shortcut or trick at the end."
        )

        completion = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": payload.question},
            ],
            temperature=0.4,
            max_tokens=800,
        )

        answer = completion.choices[0].message.content or "Sorry, I couldn't generate an answer."
        return {"answer": answer, "subject": payload.subject}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"AI service error: {str(e)}",
        )