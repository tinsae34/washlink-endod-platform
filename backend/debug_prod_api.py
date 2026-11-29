
import requests
import json

def check_api():
    url = "https://api.washlinnk.com/api/v1/premium-providers/public"
    print(f"Fetching from {url}...")
    
    try:
        response = requests.get(url)
        if response.status_code != 200:
            print(f"Error: Status {response.status_code}")
            return
            
        data = response.json()
        print(f"Found {len(data)} providers.")
        
        found_ids = 0
        total_services = 0
        
        for p in data:
            print(f"\nProvider: {p.get('company_name')}")
            services = p.get('services', [])
            for s in services:
                total_services += 1
                sub_id = s.get('subcategory_id')
                if sub_id:
                    found_ids += 1
                    print(f"   [OK] Service '{s['name']}' has subcategory_id: {sub_id}")
                else:
                    print(f"   [FAIL] Service '{s['name']}' MISSING subcategory_id")
                    
        print(f"\nSummary: {found_ids}/{total_services} services have subcategory_id.")
        
        if found_ids == 0:
            print("\nCONCLUSION: The API is NOT returning subcategory_id. The server code is likely old or wasn't restarted.")
        else:
            print("\nCONCLUSION: The API IS returning subcategory_id. The issue is likely in the Frontend filtering.")
            
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    check_api()
