from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from openai import AsyncOpenAI, APIConnectionError, APIStatusError, RateLimitError
from ..config import settings
from ..database import mongo_db
from ..dependencies import get_current_user
from ..models import User
from ..schemas import TutorRequest

router = APIRouter(prefix="/tutor", tags=["AI tutor"])

SYSTEM_INSTRUCTIONS = '''
You are AutoMaster AI, a rigorous but encouraging technical tutor.
The platform teaches Automotive Engineering, Python Programming, and Data Structures & Algorithms.
Adapt explanations to the selected subject and the learner's apparent level.
Use clear steps, practical examples, and correct technical terminology.
For coding questions, explain the reasoning and help debug safely.
For challenge questions, prefer hints and guided reasoning before revealing a full solution.
If a question is outside these subjects, still help briefly and explain the connection where useful.
Do not claim that a simulation or code was executed unless a real tool actually executed it.
'''

@router.post("")
async def ask_tutor(data: TutorRequest, user: User = Depends(get_current_user)):
    if not settings.openai_api_key:
        raise HTTPException(status_code=503, detail="OpenAI is not configured. Add OPENAI_API_KEY to backend/.env and restart the API.")
    client = AsyncOpenAI(api_key=settings.openai_api_key)
    try:
        response = await client.responses.create(
            model=settings.openai_model,
            instructions=SYSTEM_INSTRUCTIONS + f"\nSelected subject: {data.subject}.",
            input=data.message,
        )
        answer = response.output_text
        if not answer:
            raise HTTPException(status_code=502, detail="The AI model returned an empty response.")
    except RateLimitError:
        raise HTTPException(status_code=429, detail="OpenAI rate limit or quota reached. Check API usage and billing.")
    except APIConnectionError:
        raise HTTPException(status_code=502, detail="Could not connect to OpenAI. Check your internet connection.")
    except APIStatusError:
        raise HTTPException(status_code=502, detail="OpenAI returned an API error. Check the configured model and API project.")
    finally:
        await client.close()

    record = {
        "user_id": user.id,
        "conversation_id": data.conversation_id,
        "subject": data.subject,
        "user_message": data.message,
        "assistant_message": answer,
        "created_at": datetime.now(timezone.utc),
    }
    await mongo_db.tutor_messages.insert_one(record)
    return {"answer": answer, "conversation_id": data.conversation_id}
