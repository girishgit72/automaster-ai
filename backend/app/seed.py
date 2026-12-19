from sqlalchemy.orm import Session
from .models import Course

INITIAL_COURSES = [
    ("automotive-engineering", "Automotive Engineering",
     "Explore engines, transmission, vehicle dynamics, braking, suspension and electric vehicles.",
     "Automotive", "Beginner"),
    ("python-programming", "Python Programming",
     "Learn Python fundamentals, functions, object-oriented programming, modules and practical projects.",
     "Programming", "Beginner"),
    ("data-structures-algorithms", "Data Structures & Algorithms",
     "Master arrays, linked lists, stacks, queues, trees, graphs, sorting, searching and complexity.",
     "Computer Science", "Beginner"),
]

def seed_courses(db: Session) -> None:
    for slug, title, description, category, level in INITIAL_COURSES:
        exists = db.query(Course).filter(Course.slug == slug).first()
        if exists is None:
            db.add(Course(slug=slug, title=title, description=description, category=category, level=level))
    db.commit()
