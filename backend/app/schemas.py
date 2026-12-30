from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6)
    target_exam: str = "ssc-cgl"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    target_exam: str

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
    
class AIQuestionRequest(BaseModel):
    question: str = Field(..., min_length=2, max_length=2000)
    subject: str = "General"


class AIQuestionResponse(BaseModel):
    answer: str
    subject: str
    
class QuestionOut(BaseModel):
    id: int
    exam_slug: str
    subject: str
    question_text: str
    option_a: str
    option_b: str
    option_c: str
    option_d: str

    class Config:
        from_attributes = True


class QuizSubmitRequest(BaseModel):
    answers: dict[int, str]  # { question_id: "A" }


class QuizResultItem(BaseModel):
    question_id: int
    selected: str | None
    correct_option: str
    is_correct: bool
    explanation: str


class QuizSubmitResponse(BaseModel):
    total: int
    correct: int
    score_percent: float
    results: list[QuizResultItem]
    
class QuestionCreate(BaseModel):
    exam_slug: str = "ssc-cgl"
    subject: str
    question_text: str = Field(..., min_length=5, max_length=1000)
    option_a: str
    option_b: str
    option_c: str
    option_d: str
    correct_option: str = Field(..., pattern="^[A-Da-d]$")
    explanation: str = Field(..., min_length=3, max_length=1000)
    
class CourseCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    exam_slug: str = "ssc-cgl"
    subject: str = "General"
    description: str = ""


class LessonCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=255)
    youtube_url: str = Field(..., min_length=5, max_length=500)
    order_index: int = 1


class LessonOut(BaseModel):
    id: int
    course_id: int
    title: str
    youtube_url: str
    order_index: int

    class Config:
        from_attributes = True


class CourseOut(BaseModel):
    id: int
    title: str
    exam_slug: str
    subject: str
    description: str | None = ""
    lessons: list[LessonOut] = []

    class Config:
        from_attributes = True
        
        
class StudyNoteCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    exam_slug: str = "ssc-cgl"
    subject: str = "Maths"
    description: str = ""
    pdf_url: str = Field(..., min_length=5, max_length=500)
    is_premium: bool = False
    price_inr: int = 0


class StudyNoteOut(BaseModel):
    id: int
    title: str
    exam_slug: str
    subject: str
    description: str | None = ""
    pdf_url: str
    is_premium: bool = False
    price_inr: int = 0

    class Config:
        from_attributes = True
        
class PaymentRequestCreate(BaseModel):
    user_id: int
    user_email: str
    note_id: int
    amount_inr: int
    utr_number: str = Field(..., min_length=6, max_length=100)


class PaymentRequestOut(BaseModel):
    id: int
    user_id: int
    user_email: str
    note_id: int
    amount_inr: int
    utr_number: str
    status: str

    class Config:
        from_attributes = True