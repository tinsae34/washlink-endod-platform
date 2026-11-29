
import requests
import json

def check_local_api():
    # URL for local backend
    url = "http://localhost:8000/api/v1/premium-providers/public"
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
            # print(f"\nProvider: {p.get('company_name')}")
            services = p.get('services', [])
            if services:
                print(f"DEBUG RAW SERVICE: {services[0]}")
            for s in services:
                total_services += 1
                sub_id = s.get('subcategory_id')
                if sub_id:
                    found_ids += 1
                    # print(f"   [OK] Service '{s['name']}' has subcategory_id: {sub_id}")
                else:
                    print(f"   [FAIL] Service '{s['name']}' MISSING subcategory_id")
                    
        print(f"\nSummary: {found_ids}/{total_services} services have subcategory_id.")
        
        if found_ids > 0:
            print("\nCONCLUSION: LOCAL API IS WORKING! It returns subcategory_id.")
        else:
            print("\nCONCLUSION: LOCAL API IS NOT WORKING.")
            
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    check_local_api()
