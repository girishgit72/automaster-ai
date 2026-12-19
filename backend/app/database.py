from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker
from motor.motor_asyncio import AsyncIOMotorClient
from .config import settings

sqlite_args = {"check_same_thread": False} if settings.database_url.startswith("sqlite") else {}
engine = create_engine(settings.database_url, pool_pre_ping=True, connect_args=sqlite_args)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)

class Base(DeclarativeBase):
    pass

mongo_client = AsyncIOMotorClient(settings.mongodb_url, serverSelectionTimeoutMS=4000)
mongo_db = mongo_client[settings.mongodb_database]

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
