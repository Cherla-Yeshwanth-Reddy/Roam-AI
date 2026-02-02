from fastapi import APIRouter, HTTPException, Depends
from app.services.ai_service import generate_trip_ai, enrich_old_itinerary
from app.core.security import get_current_user
from app.database import get_database
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from datetime import datetime
from bson import ObjectId

router = APIRouter()

# --- MODELS ---
class TripSaveRequest(BaseModel):
    source: Optional[str] = "Unknown"
    destination: str
    startDate: Optional[str] = None
    endDate: Optional[str] = None
    itinerary: List[Dict[str, Any]]
    accommodation: Optional[List[Dict[str, Any]]] = []
    transportation: Optional[Dict[str, Any]] = {}
    packing_list: Optional[Dict[str, List[str]]] = {}
    budget_breakdown: Optional[Dict[str, str]] = {}
    local_tips: Optional[Dict[str, str]] = {}
    local_food: Optional[List[Dict[str, str]]] = []

# --- GENERATE TRIP (SMART CACHING & AUTO-UPGRADE) ---
@router.post("/generate")
async def generate_trip(data: dict, user=Depends(get_current_user)):
    """
    Generate a personalized trip itinerary using AI.
    Implements smart caching to avoid redundant API calls.
    """
    db = await get_database()
    
    source = data.get("source", "Unknown")       
    destination = data.get("destination")
    start_date = data.get("startDate") 
    end_date = data.get("endDate")
    days = data.get("days")
    interests = data.get("interests", []) 

    if not destination or not days or not start_date:
        raise HTTPException(status_code=400, detail="Missing required fields")

    interests_str = ", ".join(interests) if interests else "General Sightseeing"
    
    # 1. CHECK CACHE (DATABASE)
    print(f"🔍 Checking cache for: {destination} ({days} days) User: {user['username']}")
    
    existing_trip = await db.trips.find_one({
        "username": user["username"],
        "destination": {"$regex": f"^{destination}$", "$options": "i"},
        "duration_days": days
    })

    if existing_trip:
        print("✅ Found Saved Trip! Checking for features...")
        
        # 2. CHECK IF IT NEEDS UPGRADE (Features Check)
        itinerary = existing_trip.get("itinerary", [])
        needs_upgrade = False
        
        # Check if the first day's 'morning' is just a string (OLD format)
        if itinerary and len(itinerary) > 0:
            first_day = itinerary[0]
            if isinstance(first_day.get("morning"), str):
                needs_upgrade = True
        
        # 3. UPGRADE IF NEEDED
        if needs_upgrade:
            print("⚠️ Trip is missing Map/Image features. Auto-generating them...")
            new_itinerary = await enrich_old_itinerary(itinerary)
            
            # Update DB
            await db.trips.update_one(
                {"_id": existing_trip["_id"]},
                {"$set": {"itinerary": new_itinerary}}
            )
            
            # Update local var for return
            existing_trip["itinerary"] = new_itinerary
            print("✨ Trip Upgraded & Saved!")

        # Format for Frontend
        return {
            "itinerary": existing_trip["itinerary"],
            "packing_list": existing_trip.get("packing_list", {}),
            "budget_breakdown": existing_trip.get("budget_breakdown", {}),
            "local_tips": existing_trip.get("local_tips", {}),
            "local_food": existing_trip.get("local_food", []),
            "cached": True
        }

    # 4. IF NO TRIP FOUND -> GENERATE FRESH
    print("🚀 No saved trip found. Generating new one...")

    prompt = f"""
    Act as a local travel guide who knows {destination} inside out.
    Plan a {days}-day round trip starting from {source} to {destination}.
    Departure Date: {start_date}
    Return Date: {end_date}
    User Interests: {interests_str}.
    
    CRITICAL INSTRUCTIONS:
    1. Day 1: MUST include travel from {source} to {destination}.
    2. Last Day ({days}): MUST include travel back to {source}.
    3. Transportation: Provide daily transportation suggestions (Car/Bike/Train/Flight) with specific route maps and booking links.
       - USE DIRECT BOOKING LINKS (Do NOT use google.com/search):
         - Flight Search: `https://www.skyscanner.com/transport/flights/{source}/{destination}/{{date}}` (Use city names or codes)
         - Train/Route Search: `https://www.rome2rio.com/map/{source}/{destination}`
         - GPS Tracking: `https://flightaware.com/live/flight/{{flight_number}}` (If flight) or `https://www.google.com/search?q=track+{{train_number}}` (If train)
         - Cab Search: `https://m.uber.com/ul/?action=setPickup&client_id=roam_ai&pickup=my_location&dropoff[formatted_address]={{to_location}}`
    4. Accommodation: Provide a daily accommodation plan (Hotels/Hostels) with booking links.
       - USE BOOKING.COM LINKS: `https://www.booking.com/searchresults.html?ss={{hotel_name}}+{destination}`
    5. Tracking: Provide realistic flight/train numbers (e.g., AI101, 12345).

    RETURN ONLY JSON. STRICTLY USE THIS STRUCTURE:
    {{
      "itinerary": [
        {{
          "day": 1,
          "date": "YYYY-MM-DD",
          "theme": "Journey to {destination}",
          "morning": {{ "place": "Departure from {source}", "desc": "Travel logistics..." }},
          "afternoon": {{ "place": "Arrival in {destination}", "desc": "Checking in..." }},
          "evening": {{ "place": "Local Spot", "desc": "Relaxing..." }},
          "transport": {{
            "mode": "Flight/Train/Car",
            "details": "Suggested Flight/Train Number (realistic)",
            "route": "Route Description",
            "search_url": "Booking Search URL",
            "tracking_url": "Live Tracking URL",
            "cab_search": "Find Cab Search URL"
          }},
          "accommodation": {{
            "hotel": "Suggested Hotel Name",
            "location": "Area name",
            "booking_url": "Booking URL",
            "desc": "Hotel features..."
          }}
        }}
      ],
      "transportation_summary": {{
        "major_travel": "Summary of Flights/Trains",
        "local_modes": ["Car", "Bike", "Metro"],
        "total_estimated_transport_cost": "$200"
      }},
      "accommodation_summary": {{
        "base_camp": "Strategic area to stay",
        "total_estimated_lodging_cost": "$500"
      }},
      "packing_list": {{ "Clothing": ["Item 1"], "Gadgets": ["Item 2"] }},
      "budget_breakdown": {{ "budget_traveler": "$50/day", "standard_traveler": "$150/day", "luxury_traveler": "$400+/day" }},
      "local_tips": {{ "survival_phrase": "...", "emergency_police": "..." }},
      "local_food": [ {{ "dish": "...", "price": "...", "desc": "..." }} ]
    }}
    """

    generated_data = await generate_trip_ai(prompt)
    
    # 5. AUTO-SAVE THE NEW TRIP
    if "error" not in generated_data:
        new_trip_record = {
            "username": user["username"],
            "source": source,
            "destination": destination,
            "startDate": start_date,
            "endDate": end_date,
            "duration_days": days, 
            "itinerary": generated_data["itinerary"],
            "transportation_summary": generated_data.get("transportation_summary", {}),
            "accommodation_summary": generated_data.get("accommodation_summary", {}),
            "packing_list": generated_data["packing_list"],
            "budget_breakdown": generated_data["budget_breakdown"],
            "local_tips": generated_data["local_tips"],
            "local_food": generated_data["local_food"],
            "created_at": datetime.utcnow()
        }
        await db.trips.insert_one(new_trip_record)
        print("💾 New Trip Auto-Saved to Database!")

    return generated_data

# --- SAVE TRIP (Manual Override) ---
@router.post("/save")
async def save_trip(trip: TripSaveRequest, user=Depends(get_current_user)):
    db = await get_database()
    
    # Check if exists to avoid duplicates on manual save
    existing = await db.trips.find_one({
        "username": user["username"],
        "destination": trip.destination,
        "itinerary": trip.itinerary # Deep check might be slow, usually rely on dest/user
    })

    if existing:
        return {"message": "Trip already saved!", "trip_id": str(existing["_id"])}

    new_trip = {
        "username": user["username"], 
        "source": trip.source,
        "destination": trip.destination,
        "startDate": trip.startDate,
        "endDate": trip.endDate,
        "itinerary": trip.itinerary,
        "transportation_summary": trip.transportation, # Mapping from request
        "accommodation_summary": trip.accommodation,  # Mapping from request
        "packing_list": trip.packing_list,
        "budget_breakdown": trip.budget_breakdown,
        "local_tips": trip.local_tips,
        "local_food": trip.local_food,
        "created_at": datetime.utcnow()
    }
    
    result = await db.trips.insert_one(new_trip)
    return {"message": "Trip saved successfully", "trip_id": str(result.inserted_id)}

# --- GET MY TRIPS ---
@router.get("/my-trips")
async def get_my_trips(user=Depends(get_current_user)):
    db = await get_database()
    trips = await db.trips.find({"username": user["username"]}).to_list(length=50)
    for t in trips:
        t["id"] = str(t["_id"])
        del t["_id"]
    return trips

# --- DELETE TRIP ---
@router.delete("/{trip_id}")
async def delete_trip(trip_id: str, user=Depends(get_current_user)):
    db = await get_database()
    result = await db.trips.delete_one({
        "_id": ObjectId(trip_id), 
        "username": user["username"]
    })
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Trip not found or not authorized")
        
    return {"message": "Trip deleted successfully"}