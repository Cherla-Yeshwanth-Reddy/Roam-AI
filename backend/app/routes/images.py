from fastapi import APIRouter, Query, HTTPException
from app.services.image_service import fetch_place_image

router = APIRouter()

@router.get("/search")
async def get_image(query: str = Query(..., min_length=1, description="Place name to search")):
    """
    Returns a real image URL for the given place name.
    """
    image_url = await fetch_place_image(query)
    
    # We return JSON 200 even if null, so frontend handles the fallback/skeleton
    return {
        "query": query,
        "image_url": image_url
    }
