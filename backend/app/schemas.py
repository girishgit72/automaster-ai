from pydantic import BaseModel, EmailStr, Field, ConfigDict

class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)

class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=72)

class ProfileUpdateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)

class ProgressUpdateRequest(BaseModel):
    course_slug: str
    completed_lessons: int = Field(ge=0)
    mastery: float = Field(ge=0, le=100)

class TutorRequest(BaseModel):
    message: str = Field(min_length=1, max_length=6000)
    subject: str = Field(default="General", max_length=80)
    conversation_id: str | None = None

class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    model_config = ConfigDict(from_attributes=True)

class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
