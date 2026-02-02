import requests
import json

BASE_URL = "http://127.0.0.1:1986/api"

def test_image_search():
    print("Testing Image Search API for Rachakonda Fort...")
    try:
        res = requests.get(f"{BASE_URL}/images/search?query=Rachakonda Fort")
        if res.status_code == 200:
            data = res.json()
            print("✅ Success!")
            print(json.dumps(data, indent=2))
            
            # Check URL
            img_url = data.get("image_url")
            if img_url:
                print(f"Checking access to image: {img_url}")
                try:
                    img_res = requests.get(img_url, timeout=5)
                    print(f"Image Access Status: {img_res.status_code}")
                except Exception as e:
                    print(f"⚠️ Image access failed: {e}")
            else:
                print("❌ No image_url in response")
        else:
            print(f"❌ API Failed: {res.status_code} - {res.text}")
    except Exception as e:
        print(f"❌ Connection Error: {e}")

if __name__ == "__main__":
    test_image_search()
