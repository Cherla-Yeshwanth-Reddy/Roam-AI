from duckduckgo_search import DDGS
import json

print("Testing DuckDuckGo Search...")
try:
    results = DDGS().images("Paris Eiffel Tower", max_results=1)
    if results:
        # Convert to list if generator
        res_list = list(results)
        if res_list:
            print("Success! First Result:")
            print(json.dumps(res_list[0], indent=2))
        else:
            print("No results found.")
    else:
        print("Empty results object.")
except Exception as e:
    print(f"Error: {e}")
