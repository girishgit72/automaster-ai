from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..dependencies import get_current_user
from ..models import User, Course, UserProgress
from ..schemas import ProgressUpdateRequest

router = APIRouter(tags=["Learning dashboard"])

@router.get("/courses")
def list_courses(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    courses = db.query(Course).order_by(Course.id).all()
    # Critical isolation: progress is always filtered by the authenticated user.
    progress_rows = db.query(UserProgress).filter(UserProgress.user_id == user.id).all()
    progress_by_course = {row.course_id: row for row in progress_rows}
    return [{
        "slug": course.slug,
        "title": course.title,
        "description": course.description,
        "category": course.category,
        "level": course.level,
        "completed_lessons": progress_by_course[course.id].completed_lessons if course.id in progress_by_course else 0,
        "mastery": progress_by_course[course.id].mastery if course.id in progress_by_course else 0,
    } for course in courses]

@router.put("/progress")
def update_progress(data: ProgressUpdateRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    course = db.query(Course).filter(Course.slug == data.course_slug).first()
    if course is None:
        raise HTTPException(status_code=404, detail="Course not found")
    row = db.query(UserProgress).filter(
        UserProgress.user_id == user.id,
        UserProgress.course_id == course.id,
    ).first()
    if row is None:
        row = UserProgress(user_id=user.id, course_id=course.id)
        db.add(row)
    row.completed_lessons = data.completed_lessons
    row.mastery = data.mastery
    db.commit()
    return {"ok": True, "course_slug": course.slug, "completed_lessons": row.completed_lessons, "mastery": row.mastery}

@router.get("/dashboard")
def dashboard(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    rows = db.query(UserProgress).filter(UserProgress.user_id == user.id).all()
    average = round(sum(row.mastery for row in rows) / len(rows)) if rows else 0
    return {
        "name": user.name,
        "courses_with_progress": len(rows),
        "completed_lessons": sum(row.completed_lessons for row in rows),
        "average_mastery": average,
    }
