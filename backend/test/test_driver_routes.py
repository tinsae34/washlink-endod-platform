#!/usr/bin/env python3
"""
Test script to verify driver routes are properly registered
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from fastapi.testclient import TestClient
from main import app

def test_driver_routes():
    """Test if driver routes are accessible"""
    client = TestClient(app)
    
    print("Testing Driver Routes")
    print("=" * 50)
    
    # Test 1: Check if the app has the drivers router
    print("\n1. Checking app routes...")
    routes = [route.path for route in app.routes]
    driver_routes = [route for route in routes if '/drivers' in route]
    print(f"   All routes: {len(routes)}")
    print(f"   Driver routes found: {len(driver_routes)}")
    for route in driver_routes:
        print(f"   - {route}")
    
    # Test 2: Test the request-otp endpoint
    print("\n2. Testing request-otp endpoint...")
    try:
        response = client.post("/api/v1/drivers/request-otp", json={"phone_number": 251912345678})
        print(f"   Status: {response.status_code}")
        print(f"   Response: {response.text[:200]}")
    except Exception as e:
        print(f"   Error: {e}")
    
    # Test 3: Test a simple GET endpoint
    print("\n3. Testing drivers list endpoint...")
    try:
        response = client.get("/api/v1/drivers/")
        print(f"   Status: {response.status_code}")
        print(f"   Response: {response.text[:200]}")
    except Exception as e:
        print(f"   Error: {e}")
    
    # Test 4: Check OpenAPI docs
    print("\n4. Checking OpenAPI docs...")
    try:
        response = client.get("/api/v1/openapi.json")
        if response.status_code == 200:
            openapi_data = response.json()
            paths = openapi_data.get("paths", {})
            driver_paths = {k: v for k, v in paths.items() if "/drivers" in k}
            print(f"   Driver paths in OpenAPI: {len(driver_paths)}")
            for path in driver_paths.keys():
                print(f"   - {path}")
        else:
            print(f"   OpenAPI docs status: {response.status_code}")
    except Exception as e:
        print(f"   Error: {e}")

if __name__ == "__main__":
    test_driver_routes()
