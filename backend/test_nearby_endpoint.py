
import requests
import json
import sys

# Configuration
BASE_URL = "http://localhost:8000/api/v1"

def test_nearby_endpoint():
    print(f"Testing Nearby Services Endpoint at {BASE_URL}...\n")

    # 1. Get Car Wash Category ID
    print("1. Fetching Categories...")
    try:
        resp = requests.get(f"{BASE_URL}/service-categories/public")
        categories = resp.json()
        
        car_wash_id = None
        for cat in categories:
            if cat['name'] == "Car Wash":
                car_wash_id = cat['id']
                print(f"   Found 'Car Wash': {car_wash_id}")
                break
        
        if not car_wash_id:
            print("   ERROR: 'Car Wash' category not found!")
            return

        # 2. Call Nearby Services Endpoint
        print("\n2. Calling /public/nearby-services...")
        params = {
            "category_id": car_wash_id,
            "latitude": 9.0, # Approximate Addis Ababa lat
            "longitude": 38.75, # Approximate Addis Ababa lon
            "radius_km": 500 # Large radius to ensure we find our seed data
        }
        
        nearby_resp = requests.get(f"{BASE_URL}/premium-providers/public/nearby-services", params=params)
        
        if nearby_resp.status_code != 200:
            print(f"   ERROR: Status {nearby_resp.status_code}")
            print(f"   Response: {nearby_resp.text}")
            return
            
        providers = nearby_resp.json()
        print(f"   Found {len(providers)} providers.")
        
        for p in providers:
            print(f"\n   Provider: {p.get('company_name')} (Dist: {p.get('distance_km')} km)")
            services = p.get('services', [])
            print(f"   Services ({len(services)}):")
            for s in services:
                print(f"     - {s.get('name')} (${s.get('price')}) [ID: {s.get('subcategory_id')}]")
                
            # Verify NO "Pool Cleaning" or mismatched services exist
            for s in services:
                if "Pool" in s.get('name', '') or "Garden" in s.get('name', ''):
                    print("     [FAIL] Found unrelated service!")
            
            if p.get('_debug_version'):
                print(f"   Debug Version: {p.get('_debug_version')}")

    except Exception as e:
        print(f"   EXCEPTION: {e}")

if __name__ == "__main__":
    test_nearby_endpoint()

