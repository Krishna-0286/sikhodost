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