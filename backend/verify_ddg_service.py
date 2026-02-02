from app.services.image_service import fetch_place_image
import asyncio

async def test():
    print("Testing Service Function directly...")
    try:
        url = await fetch_place_image("Paris Eiffel Tower")
        print(f"Result URL: {url}")
    except Exception as e:
        print(f"Test Error: {e}")

if __name__ == "__main__":
    asyncio.run(test())
