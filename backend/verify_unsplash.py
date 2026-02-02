import os
import requests
from dotenv import load_dotenv

load_dotenv()
KEY = os.getenv("UNSPLASH_ACCESS_KEY")
if not KEY:
    print("KEY NOT FOUND")
    exit()

print(f"Key loaded: {KEY[:5]}...")

# Test the specific failed query
queries = ["Rachakonda Fort travel landmark", "Rachakonda Fort", "Rachakonda", "Fort India"]

url = "https://api.unsplash.com/search/photos"

for q in queries:
    print(f"\nTesting: '{q}'")
    params = {"query": q, "per_page": 1, "client_id": KEY}
    try:
        res = requests.get(url, params=params)
        if res.status_code == 200:
            data = res.json()
            print(f"Total Results: {data['total']}")
            if data['results']:
                print("✅ Found:", data['results'][0]['urls']['regular'])
                break # Stop if found
            else:
                print("❌ No results")
        else:
            print(f"❌ API Error {res.status_code}: {res.text}")
    except Exception as e:
        print("Ex:", e)
