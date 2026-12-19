from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import settings
from .database import Base, engine, SessionLocal, mongo_client
from .seed import seed_courses
from .routers.auth_routes import router as auth_router
from .routers.courses import router as learning_router
from .routers.tutor import router as tutor_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_courses(db)
    finally:
        db.close()
    try:
        await mongo_client.admin.command("ping")
        app.state.mongo_status = "connected"
    except Exception:
        app.state.mongo_status = "unavailable"
    yield
    mongo_client.close()

app = FastAPI(title=settings.app_name, version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)
app.include_router(auth_router, prefix="/api")
app.include_router(learning_router, prefix="/api")
app.include_router(tutor_router, prefix="/api")

@app.get("/health", tags=["System"])
async def health():
    return {
        "status": "ok",
        "app": settings.app_name,
        "mongodb": getattr(app.state, "mongo_status", "not_checked"),
        "openai_configured": bool(settings.openai_api_key),
    }
