import os
import itertools
from dotenv import load_dotenv

load_dotenv()

class KeyManager:
    def __init__(self):
        # Load keys from string and split by comma
        keys_str = os.getenv("GEMINI_API_KEYS", "")
        self.keys = [k.strip() for k in keys_str.split(",") if k.strip()]
        
        if not self.keys:
            raise ValueError("No API keys found in .env variable 'GEMINI_API_KEYS'")
            
        # Create an infinite cycle iterator
        self.key_cycle = itertools.cycle(self.keys)

    def get_next_key(self):
        """Returns the next key in the rotation."""
        key = next(self.key_cycle)
        # print(f"🔑 Using Key: ...{key[-4:]}") # Uncomment for debugging
        return key

    def get_key_count(self):
        return len(self.keys)

# Singleton instance to be used everywhere
key_manager = KeyManager()