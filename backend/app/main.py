import os
from groq import Groq
import csv
import io
from fastapi import FastAPI, Depends, HTTPException, Header, UploadFile, File, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.database import Base, engine, get_db, check_db_connection
from app import models, schemas, auth

ADMIN_EMAIL = "1krishna@gmail.com"

# Automatically create tables in Supabase if they don't exist yet
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SikhoDost API",
    description="Backend API for the SikhoDost Learning & Exam Preparation Platform",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://sikhodost-xtxl.vercel.app",
    ],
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


@app.get("/api/quizzes/questions", response_model=list[schemas.QuestionOut])
def get_quiz_questions(
    exam_slug: str = "ssc-cgl",
    subject: str | None = None,
    limit: int = 10,
    db: Session = Depends(get_db),
):
    query = db.query(models.Question).filter(models.Question.exam_slug == exam_slug)
    if subject and subject != "All":
        query = query.filter(models.Question.subject == subject)
    return query.limit(limit).all()


@app.post("/api/quizzes/submit", response_model=schemas.QuizSubmitResponse)
def submit_quiz(payload: schemas.QuizSubmitRequest, db: Session = Depends(get_db)):
    if not payload.answers:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No answers submitted.",
        )

    question_ids = list(payload.answers.keys())
    questions = (
        db.query(models.Question).filter(models.Question.id.in_(question_ids)).all()
    )
    q_map = {q.id: q for q in questions}

    results: list[schemas.QuizResultItem] = []
    correct_count = 0

    for q_id, selected in payload.answers.items():
        q = q_map.get(q_id)
        if not q:
            continue
        is_correct = selected.upper() == q.correct_option.upper()
        if is_correct:
            correct_count += 1
        results.append(
            schemas.QuizResultItem(
                question_id=q.id,
                selected=selected.upper(),
                correct_option=q.correct_option.upper(),
                is_correct=is_correct,
                explanation=q.explanation,
            )
        )

    total = len(results)
    score_percent = round((correct_count / total) * 100, 1) if total > 0 else 0.0
    return {
        "total": total,
        "correct": correct_count,
        "score_percent": score_percent,
        "results": results,
    }


@app.get("/api/admin/users")
def get_all_users_for_admin(
    db: Session = Depends(get_db),
    x_admin_email: str = Header(default=""),
):
    if x_admin_email.lower() != ADMIN_EMAIL.lower():
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access only.",
        )

    users = db.query(models.User).order_by(models.User.id.desc()).all()
    payments = db.query(models.PaymentRequest).all()

    payments_by_user: dict[int, list[models.PaymentRequest]] = {}
    for p in payments:
        payments_by_user.setdefault(p.user_id, []).append(p)

    result = []
    for u in users:
        user_payments = payments_by_user.get(u.id, [])
        approved_notes = [p.note_id for p in user_payments if p.status == "approved"]
        pending_count = sum(1 for p in user_payments if p.status == "pending")
        total_paid = sum(p.amount_inr for p in user_payments if p.status == "approved")

        if approved_notes:
            payment_status = "Paid"
        elif pending_count > 0:
            payment_status = "Pending"
        else:
            payment_status = "Unpaid"

        result.append(
            {
                "id": u.id,
                "full_name": getattr(u, "full_name", "Student"),
                "email": u.email,
                "target_exam": getattr(u, "target_exam", "ssc-cgl"),
                "created_at": str(getattr(u, "created_at", ""))[:10],
                "payment_status": payment_status,
                "unlocked_notes_count": len(approved_notes),
                "pending_payments_count": pending_count,
                "total_paid_inr": total_paid,
            }
        )
    return result


@app.post("/api/admin/questions", response_model=schemas.QuestionOut, status_code=status.HTTP_201_CREATED)
def create_question(payload: schemas.QuestionCreate, db: Session = Depends(get_db)):
    new_q = models.Question(
        exam_slug=payload.exam_slug,
        subject=payload.subject,
        question_text=payload.question_text,
        option_a=payload.option_a,
        option_b=payload.option_b,
        option_c=payload.option_c,
        option_d=payload.option_d,
        correct_option=payload.correct_option.upper(),
        explanation=payload.explanation,
    )
    db.add(new_q)
    db.commit()
    db.refresh(new_q)
    return new_q


@app.post("/api/admin/questions/upload-csv")
async def upload_questions_csv(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    if not file.filename or not file.filename.endswith(".csv"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please upload a valid .csv file.",
        )

    content = await file.read()
    try:
        decoded = content.decode("utf-8-sig")
    except UnicodeDecodeError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="CSV file must be UTF-8 encoded.",
        )

    reader = csv.DictReader(io.StringIO(decoded))
    required_cols = {
        "exam_slug",
        "subject",
        "question_text",
        "option_a",
        "option_b",
        "option_c",
        "option_d",
        "correct_option",
        "explanation",
    }

    if not reader.fieldnames or not required_cols.issubset(set(reader.fieldnames)):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"CSV must contain these columns: {', '.join(sorted(required_cols))}",
        )

    added_count = 0
    for row in reader:
        correct_opt = (row.get("correct_option") or "").strip().upper()
        if correct_opt not in {"A", "B", "C", "D"}:
            continue
        q = models.Question(
            exam_slug=(row.get("exam_slug") or "ssc-cgl").strip(),
            subject=(row.get("subject") or "General").strip(),
            question_text=(row.get("question_text") or "").strip(),
            option_a=(row.get("option_a") or "").strip(),
            option_b=(row.get("option_b") or "").strip(),
            option_c=(row.get("option_c") or "").strip(),
            option_d=(row.get("option_d") or "").strip(),
            correct_option=correct_opt,
            explanation=(row.get("explanation") or "").strip(),
        )
        db.add(q)
        added_count += 1

    db.commit()
    return {"message": f"Successfully uploaded {added_count} questions!", "count": added_count}


@app.get("/api/courses", response_model=list[schemas.CourseOut])
def list_courses(exam_slug: str | None = None, db: Session = Depends(get_db)):
    query = db.query(models.Course)
    if exam_slug and exam_slug != "All":
        query = query.filter(models.Course.exam_slug == exam_slug)
    courses = query.order_by(models.Course.id.desc()).all()

    output = []
    for c in courses:
        lessons = (
            db.query(models.CourseLesson)
            .filter(models.CourseLesson.course_id == c.id)
            .order_by(models.CourseLesson.order_index.asc(), models.CourseLesson.id.asc())
            .all()
        )
        output.append(
            schemas.CourseOut(
                id=c.id,
                title=c.title,
                exam_slug=c.exam_slug,
                subject=c.subject,
                description=c.description or "",
                lessons=lessons,
            )
        )
    return output


@app.post("/api/admin/courses", response_model=schemas.CourseOut, status_code=status.HTTP_201_CREATED)
def create_course(payload: schemas.CourseCreate, db: Session = Depends(get_db)):
    course = models.Course(
        title=payload.title,
        exam_slug=payload.exam_slug,
        subject=payload.subject,
        description=payload.description,
    )
    db.add(course)
    db.commit()
    db.refresh(course)
    return schemas.CourseOut(
        id=course.id,
        title=course.title,
        exam_slug=course.exam_slug,
        subject=course.subject,
        description=course.description or "",
        lessons=[],
    )


@app.post(
    "/api/admin/courses/{course_id}/lessons",
    response_model=schemas.LessonOut,
    status_code=status.HTTP_201_CREATED,
)
def add_lesson_to_course(
    course_id: int,
    payload: schemas.LessonCreate,
    db: Session = Depends(get_db),
):
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found.",
        )

    lesson = models.CourseLesson(
        course_id=course_id,
        title=payload.title,
        youtube_url=payload.youtube_url,
        order_index=payload.order_index,
    )
    db.add(lesson)
    db.commit()
    db.refresh(lesson)
    return lesson


@app.post("/api/admin/courses/{course_id}/upload-csv")
async def upload_course_lessons_csv(
    course_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found.",
        )

    if not file.filename or not file.filename.endswith(".csv"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please upload a valid .csv file.",
        )

    content = await file.read()
    try:
        decoded = content.decode("utf-8-sig")
    except UnicodeDecodeError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="CSV file must be UTF-8 encoded.",
        )

    reader = csv.DictReader(io.StringIO(decoded))
    required_cols = {"title", "youtube_url"}

    if not reader.fieldnames or not required_cols.issubset(set(reader.fieldnames)):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="CSV must contain at least these columns: title, youtube_url (optional: order_index)",
        )

    existing_count = (
        db.query(models.CourseLesson)
        .filter(models.CourseLesson.course_id == course_id)
        .count()
    )

    added_count = 0
    for idx, row in enumerate(reader, start=1):
        title = (row.get("title") or "").strip()
        youtube_url = (row.get("youtube_url") or "").strip()
        if not title or not youtube_url:
            continue

        raw_order = (row.get("order_index") or "").strip()
        order_index = int(raw_order) if raw_order.isdigit() else existing_count + idx

        lesson = models.CourseLesson(
            course_id=course_id,
            title=title,
            youtube_url=youtube_url,
            order_index=order_index,
        )
        db.add(lesson)
        added_count += 1

    db.commit()
    return {
        "message": f"Successfully uploaded {added_count} lessons to '{course.title}'!",
        "count": added_count,
    }


@app.get("/api/notes", response_model=list[schemas.StudyNoteOut])
def list_notes(
    exam_slug: str | None = None,
    subject: str | None = None,
    db: Session = Depends(get_db),
):
    query = db.query(models.StudyNote)
    if exam_slug and exam_slug != "All":
        query = query.filter(models.StudyNote.exam_slug == exam_slug)
    if subject and subject != "All":
        query = query.filter(models.StudyNote.subject == subject)
    return query.order_by(models.StudyNote.id.desc()).all()


@app.post("/api/admin/notes", response_model=schemas.StudyNoteOut, status_code=status.HTTP_201_CREATED)
def create_note(payload: schemas.StudyNoteCreate, db: Session = Depends(get_db)):
    note = models.StudyNote(
        title=payload.title,
        exam_slug=payload.exam_slug,
        subject=payload.subject,
        description=payload.description,
        pdf_url=payload.pdf_url,
        is_premium=payload.is_premium,
        price_inr=payload.price_inr if payload.is_premium else 0,
    )
    db.add(note)
    db.commit()
    db.refresh(note)
    return note


@app.post("/api/payments/submit-utr", response_model=schemas.PaymentRequestOut, status_code=status.HTTP_201_CREATED)
def submit_utr_payment(payload: schemas.PaymentRequestCreate, db: Session = Depends(get_db)):
    payment = models.PaymentRequest(
        user_id=payload.user_id,
        user_email=payload.user_email,
        note_id=payload.note_id,
        amount_inr=payload.amount_inr,
        utr_number=payload.utr_number.strip(),
        status="pending",
    )
    db.add(payment)
    db.commit()
    db.refresh(payment)
    return payment


@app.get("/api/payments/my-unlocked/{user_id}", response_model=list[int])
def get_unlocked_notes(user_id: int, db: Session = Depends(get_db)):
    rows = (
        db.query(models.PaymentRequest.note_id)
        .filter(
            models.PaymentRequest.user_id == user_id,
            models.PaymentRequest.status == "approved",
        )
        .all()
    )
    return [r[0] for r in rows]


@app.get("/api/admin/payments", response_model=list[schemas.PaymentRequestOut])
def list_all_payments(db: Session = Depends(get_db)):
    return db.query(models.PaymentRequest).order_by(models.PaymentRequest.id.desc()).all()


@app.post("/api/admin/payments/{payment_id}/{action}", response_model=schemas.PaymentRequestOut)
def update_payment_status(payment_id: int, action: str, db: Session = Depends(get_db)):
    if action not in {"approve", "reject"}:
        raise HTTPException(status_code=400, detail="Action must be 'approve' or 'reject'.")
    payment = db.query(models.PaymentRequest).filter(models.PaymentRequest.id == payment_id).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Payment request not found.")
    payment.status = "approved" if action == "approve" else "rejected"
    db.commit()
    db.refresh(payment)
    return payment