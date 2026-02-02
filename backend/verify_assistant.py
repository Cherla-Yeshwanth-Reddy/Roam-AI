import requests
import json
import time

# Note: The router is mounted at /api/assistant
BASE_URL = "http://127.0.0.1:1986/api"

def test_translator():
    print("\n--- Testing Translator ---")
    payload = {
        "text": "Hello, how are you?",
        "target_lang": "es-ES"
    }
    try:
        res = requests.post(f"{BASE_URL}/assistant/translate", json=payload)
        if res.status_code == 200:
            print("✅ Translator Success!")
            print(f"Input: {payload['text']}")
            print(f"Output: {res.json().get('translated_text', 'No Text')}")
            return True
        else:
            print(f"❌ Translator Failed: {res.status_code} - {res.text}")
            return False
    except Exception as e:
        print(f"❌ Translator Connection Error: {e}")
        return False

def test_guide():
    print("\n--- Testing Tour Guide ---")
    payload = {
        "question": "What is a famous food in Paris?",
        "itinerary": [{"day": 1, "theme": "Arrival in Paris"}]
    }
    try:
        res = requests.post(f"{BASE_URL}/assistant/guide", json=payload)
        if res.status_code == 200:
            print("✅ Guide Success!")
            print(f"Question: {payload['question']}")
            print(f"Reply: {res.json().get('reply', 'No Reply')}")
            return True
        else:
            print(f"❌ Guide Failed: {res.status_code} - {res.text}")
            return False
    except Exception as e:
        print(f"❌ Guide Connection Error: {e}")
        return False

if __name__ == "__main__":
    print("🚀 Starting Assistant Verification on Port 1986...")
    t = test_translator()
    g = test_guide()
    
    if t and g:
        print("\n🎉 ALL SYSTEMS GO! Assistant is working perfectly.")
    else:
        print("\n⚠️ ISSUES DETECTED.")
