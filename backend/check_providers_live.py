
import requests
import json
import sys

def check_url(url, name):
    print(f"\n--- Checking {name} ({url}) ---")
    try:
        response = requests.get(url, timeout=10)
        if response.status_code != 200:
            print(f"Error: Status {response.status_code}")
            return

        data = response.json()
        print(f"Found {len(data)} providers.")
        
        found_ids = 0
        total_services = 0
        categories = set()
        
        for p in data:
            print(f"Provider: {p.get('company_name')}")
            services = p.get('services', [])
            
            for s in services:
                total_services += 1
                sub_id = s.get('subcategory_id')
                if sub_id:
                    found_ids += 1
                    categories.add(sub_id)
                else:
                    print(f"   [FAIL] Service '{s.get('name')}' MISSING subcategory_id")
                    print(f"   RAW: {s}")
                    
        print(f"Summary: {found_ids}/{total_services} services have subcategory_id.")
        print(f"Unique categories found: {len(categories)}")
        if categories:
            print(f"Sample categories: {list(categories)[:5]}")

    except Exception as e:
        print(f"Error checking {name}: {e}")

if __name__ == "__main__":
    check_url("http://localhost:8000/api/v1/premium-providers/public", "LOCAL")
    check_url("https://api.washlinnk.com/api/v1/premium-providers/public", "PRODUCTION")
