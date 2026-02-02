import os
import requests
import asyncio
from dotenv import load_dotenv

# Load env vars to ensure we get the keys
load_dotenv()

# Google Places API Keys (Round-Robin)
GOOGLE_PLACES_KEYS = [
    os.getenv("GOOGLE_PLACES_API_KEY"),
    os.getenv("GOOGLE_PLACES_API_KEY_2")
]
GOOGLE_PLACES_KEYS = [k for k in GOOGLE_PLACES_KEYS if k]  # Filter out None values

UNSPLASH_ACCESS_KEY = os.getenv("UNSPLASH_ACCESS_KEY")

# Global counter for round-robin rotation
_places_key_index = 0

def _get_next_places_key():
    """Get next Places API key using round-robin."""
    global _places_key_index
    if not GOOGLE_PLACES_KEYS:
        return None
    key = GOOGLE_PLACES_KEYS[_places_key_index % len(GOOGLE_PLACES_KEYS)]
    _places_key_index += 1
    return key

async def fetch_place_image(place_name: str):
    """
    Fetches image URL for a given place name.
    Fallback chain: Unsplash → Places Key 1 → Places Key 2 → Google Image Search
    """
    try:
        loop = asyncio.get_event_loop()
        
        # 1. Try Unsplash (Primary)
        if UNSPLASH_ACCESS_KEY:
            print(f"🔍 Searching Unsplash for: {place_name}")
            # Try with "travel" context first
            url = await loop.run_in_executor(None, _search_unsplash_sync, f"{place_name} travel")
            if url:
                print(f"✅ Found image via Unsplash (travel)")
                return url
            
            # Try without context
            url = await loop.run_in_executor(None, _search_unsplash_sync, place_name)
            if url:
                print(f"✅ Found image via Unsplash (direct)")
                return url

        # 2. Try Google Places API with both keys (Round-Robin)
        if GOOGLE_PLACES_KEYS:
            for attempt in range(len(GOOGLE_PLACES_KEYS)):
                key = _get_next_places_key()
                key_num = (attempt % len(GOOGLE_PLACES_KEYS)) + 1
                print(f"🔍 Searching Google Places (Key {key_num}) for: {place_name}")
                url = await loop.run_in_executor(None, _search_google_places_sync, place_name, key)
                if url:
                    print(f"✅ Found image via Google Places (Key {key_num})")
                    return url
                print(f"⚠️ Key {key_num} failed, trying next...")
        
        # 3. Final fallback: Google Image Search redirect
        print(f"🔍 Final fallback: Google Image Search for: {place_name}")
        google_search_url = f"https://www.google.com/search?tbm=isch&q={place_name.replace(' ', '+')}+travel"
        print(f"✅ Returning Google Image Search link")
        return google_search_url

    except Exception as e:
        print(f"Error fetching image for {place_name}: {e}")
        # Even on error, return Google Image Search as last resort
        return f"https://www.google.com/search?tbm=isch&q={place_name.replace(' ', '+')}+travel"

    except Exception as e:
        print(f"Error fetching image for {place_name}: {e}")
        # Even on error, return Google Image Search as last resort
        return f"https://www.google.com/search?tbm=isch&q={place_name.replace(' ', '+')}+travel"

def _search_google_places_sync(query, api_key):
    """
    Search Google Places API for a place photo.
    Returns the photo URL or None.
    """
    try:
        # Step 1: Find Place
        find_url = "https://maps.googleapis.com/maps/api/place/findplacefromtext/json"
        find_params = {
            "input": query,
            "inputtype": "textquery",
            "fields": "photos,place_id",
            "key": api_key
        }
        
        find_res = requests.get(find_url, params=find_params, timeout=5)
        
        if find_res.status_code != 200:
            print(f"Places API Error: {find_res.status_code}")
            return None
        
        find_data = find_res.json()
        candidates = find_data.get("candidates", [])
        
        if not candidates or "photos" not in candidates[0]:
            print(f"No photos found for {query}")
            return None
        
        # Step 2: Get Photo Reference
        photo_reference = candidates[0]["photos"][0]["photo_reference"]
        
        # Step 3: Build Photo URL
        photo_url = f"https://maps.googleapis.com/maps/api/place/photo?maxwidth=1200&photo_reference={photo_reference}&key={api_key}"
        
        return photo_url
        
    except Exception as e:
        print(f"Google Places Request Error: {e}")
        return None

def _search_unsplash_sync(query):
    """
    Search Unsplash API for an image.
    Returns the image URL or None.
    """
    try:
        url = "https://api.unsplash.com/search/photos"
        params = {
            "query": query,
            "per_page": 1,
            "orientation": "landscape",
            "client_id": UNSPLASH_ACCESS_KEY
        }
        res = requests.get(url, params=params, timeout=5)
        
        if res.status_code == 200:
            data = res.json()
            results = data.get("results", [])
            if results:
                return results[0]["urls"]["regular"]
        else:
            print(f"Unsplash API Error: {res.status_code}")
            
    except Exception as e:
        print(f"Unsplash Request Error: {e}")
    return None
