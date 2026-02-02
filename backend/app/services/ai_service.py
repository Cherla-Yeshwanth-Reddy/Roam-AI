from google import genai
from google.genai import types
import os
import json
import asyncio
from app.core.key_manager import key_manager

# --- 🧠 GROUP A: TRIP GENERATION (The "Brains") ---
TRIP_MODELS = [
    "gemini-2.5-pro",                # 1. Best Intelligence (Newest)
    "gemini-2.5-flash",              # 2. Fast & Smart
    "gemini-2.0-flash",              # 3. Reliable Standard
    "gemini-pro-latest"              # 4. Fallback
]

# --- ⚡ GROUP B: TRANSLATOR (The "Speedsters") ---
TRANSLATOR_MODELS = [
    "gemini-2.5-flash-lite",                 # 1. Ultra-Fast Newest
    "gemini-2.0-flash-lite-preview-02-05",  # 2. Fast Preview
    "gemini-flash-lite-latest",              # 3. General Lite Alias
    "gemini-2.0-flash-lite"                  # 4. Stable Lite
]

async def generate_with_fallback(prompt: str, model_list: list, is_json: bool = False):
    """
    Tries models from a list, rotating keys if a quota error occurs.
    """
    # Allow retries up to 2x the number of keys (to cycle through keys if needed)
    max_retries = key_manager.get_key_count() * 2
    attempts = 0

    # Iterate through models. For each model, we try to get a working key.
    for model_name in model_list:
        if attempts > max_retries:
            break

        try:
            # 1. Get the next key from rotation
            current_key = key_manager.get_next_key()
            
            # 2. Initialize Client with this specific key
            client = genai.Client(api_key=current_key)
            
            print(f"🤖 Attempting {model_name} (Key ending ...{current_key[-4:]})...")
            
            config = types.GenerateContentConfig(
                temperature=0.7
            )
            
            if is_json:
                config.response_mime_type = "application/json"

            final_prompt = prompt
            if is_json:
                final_prompt = prompt + "\n\nCRITICAL: Return strictly valid JSON."
            
            response = client.models.generate_content(
                model=model_name,
                contents=final_prompt,
                config=config
            )
            
            text = response.text.strip()

            if is_json:
                # Clean up markdown code blocks if present
                if text.startswith("```json"): text = text[7:]
                if text.startswith("```"): text = text[3:]
                if text.endswith("```"): text = text[:-3]
                return json.loads(text)
            else:
                return text

        except Exception as e:
            error_str = str(e).lower()
            
            # CHECK FOR QUOTA ERRORS (429 or 403 sometimes)
            if "429" in error_str or "quota" in error_str or "resource_exhausted" in error_str:
                print(f"⚠️ Quota exceeded on key ...{current_key[-4:]}. Switching keys...")
                attempts += 1
                await asyncio.sleep(0.5) # Short pause before retry
                # We do NOT break the loop; we continue to try the NEXT key with the SAME or NEXT model
                continue 
            
            # CHECK FOR MODEL ERRORS (If model doesn't exist on that key)
            if "not found" in error_str or "404" in error_str:
                print(f"⚠️ Model {model_name} not found on this key. Trying next model...")
                continue # Try next model in the list

            print(f"❌ Failed on {model_name}: {e}")
            continue

    print("❌ ALL MODELS/KEYS FAILED.")
    return None

# --- FUNCTION 1: FOR TRIPS ---
async def generate_trip_ai(prompt: str):
    schema_instruction = """
    You MUST return the response in the following strict JSON format:
    {
      "itinerary": [
        {
          "day": 1,
          "date": "YYYY-MM-DD",
          "theme": "Theme of the day",
          "morning": { "place": "Exact Name of Place", "desc": "Activity description..." },
          "afternoon": { "place": "Exact Name of Place", "desc": "Activity description..." },
          "evening": { "place": "Exact Name of Place", "desc": "Activity description..." },
          "transport": {
            "mode": "Flight/Train/Car/Bike",
            "details": "Flight/Train number or description",
            "route": "Route description",
            "search_url": "Booking search URL",
            "tracking_url": "Live tracking URL",
            "cab_search": "Cab search URL"
          },
          "accommodation": {
            "hotel": "Hotel name",
            "location": "Area/neighborhood",
            "booking_url": "Hotel booking URL",
            "desc": "Hotel description"
          }
        }
      ],
      "transportation_summary": {
        "major_travel": "Summary of major transportation",
        "local_modes": ["Car", "Bike", "Metro"],
        "total_estimated_transport_cost": "$200"
      },
      "accommodation_summary": {
        "base_camp": "Recommended area to stay",
        "total_estimated_lodging_cost": "$500"
      },
      "packing_list": { "Category": ["Item"] },
      "budget_breakdown": { "budget_traveler": "$50-80" },
      "local_tips": { "emergency_police": "100" },
      "local_food": [ { "dish": "Name", "price": "$5", "desc": "Yum" } ]
    }
    
    CRITICAL: 'morning', 'afternoon', and 'evening' MUST be objects with 'place' and 'desc'.
    CRITICAL: Each day MUST include 'transport' and 'accommodation' objects.
    """
    
    full_prompt = prompt + schema_instruction
    result = await generate_with_fallback(full_prompt, model_list=TRIP_MODELS, is_json=True)
    
    if result:
        return result
    
    return {
        "itinerary": [],
        "packing_list": {},
        "budget_breakdown": {},
        "local_tips": {},
        "local_food": [],
        "error": "Failed to generate trip. Please try again later."
    }

# --- FUNCTION 2: FOR TRANSLATOR ---
async def generate_chat_ai(prompt: str):
    result = await generate_with_fallback(prompt, model_list=TRANSLATOR_MODELS, is_json=False)
    if result:
        return result
    return "Sorry, I am having trouble connecting to the AI right now."

# --- FUNCTION 3: CONTEXT-AWARE GUIDE ---
async def ask_trip_guide(question: str, itinerary_context: dict):
    context_str = json.dumps(itinerary_context, indent=2)
    prompt = f"""
    You are an expert local travel guide.
    Trip Context: {context_str}
    User Question: "{question}"
    Keep answers helpful, friendly, and concise.
    """
    result = await generate_with_fallback(prompt, model_list=TRIP_MODELS, is_json=False)
    if result:
        return result
    return "I'm having trouble checking your itinerary right now. Please try again."

# --- FUNCTION 4: SMART UPGRADER (ENRICHMENT) ---
async def enrich_old_itinerary(itinerary_data):
    """
    Takes an old itinerary (where morning/afternoon are just strings)
    and converts them into objects { place: "...", desc: "..." }
    so Maps and Images work.
    """
    print("🛠️ Enrichment: Upgrading old itinerary with Place Names...")
    
    prompt = f"""
    I have a travel itinerary where activities are just plain text.
    I need you to extract the main 'Place Name' for Google Maps from each description.

    Current Data:
    {json.dumps(itinerary_data)}

    Return the EXACT same JSON structure, but convert every 'morning', 'afternoon', and 'evening' field from a string to this object format:
    {{
        "place": "Name of the location or landmark",
        "desc": "The original description text"
    }}

    If it is already an object, leave it alone.
    Return ONLY valid JSON.
    """

    # We use the translator models as they are fast enough for this structure fix
    try:
        enriched_data = await generate_with_fallback(prompt, model_list=TRANSLATOR_MODELS, is_json=True)
        return enriched_data
    except Exception as e:
        print(f"❌ Enrichment Failed: {e}")
        return itinerary_data # Return original if fix fails