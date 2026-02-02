from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services import ai_service

router = APIRouter()

# --- DATA MODELS ---
# Model for the Chat Guide (needs context)
class GuideRequest(BaseModel):
    question: str
    itinerary: list

# Model for the Translator (needs language code)
class TranslationRequest(BaseModel):
    text: str
    target_lang: str

# --- ROUTE 1: CHAT GUIDE ---
# Frontend calls: POST /assistant/guide
@router.post("/guide")
async def chat_guide(request: GuideRequest):
    """
    Receives a user question AND the full itinerary.
    Uses the 'Smart' AI model to answer based on that specific trip context.
    """
    if not request.question or not request.itinerary:
        raise HTTPException(status_code=400, detail="Missing question or itinerary context")
    
    # Call the context-aware function in ai_service
    reply = await ai_service.ask_trip_guide(request.question, request.itinerary)
    
    return {"reply": reply}

# --- ROUTE 2: TRANSLATOR ---
# Frontend calls: POST /assistant/translate
@router.post("/translate")
async def translate_text(request: TranslationRequest):
    """
    Receives text and a target language code (e.g., 'es-ES').
    Uses the 'Fast' AI model to strictly translate the text.
    """
    if not request.text:
        raise HTTPException(status_code=400, detail="Missing text to translate")
    
    # Construct a strict translation prompt
    prompt = f"Translate the following text into the language code '{request.target_lang}'. Return ONLY the translated text, no explanations.\n\nText: {request.text}"
    
    # Call the fast chat function in ai_service
    translated_text = await ai_service.generate_chat_ai(prompt)
    
    return {"translated_text": translated_text}