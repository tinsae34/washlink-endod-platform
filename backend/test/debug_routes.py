#!/usr/bin/env python3
"""
Debug script to check route registration
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

def debug_routes():
    print("=== DEBUGGING ROUTE REGISTRATION ===")
    
    try:
        # Test 1: Import drivers module
        print("\n1. Testing drivers module import...")
        from api.v1.endpoints import drivers
        print(f"   ✅ Drivers module imported successfully")
        print(f"   Router: {drivers.router}")
        print(f"   Routes in drivers router: {len(drivers.router.routes)}")
        
        # Test 2: Import routers module
        print("\n2. Testing routers module import...")
        from api.v1.routers import api_router
        print(f"   ✅ API router imported successfully")
        print(f"   Routes in API router: {len(api_router.routes)}")
        
        # Test 3: Check driver routes in API router
        print("\n3. Checking driver routes in API router...")
        driver_routes = [route for route in api_router.routes if hasattr(route, 'path') and '/drivers' in route.path]
        print(f"   Driver routes found: {len(driver_routes)}")
        for route in driver_routes:
            print(f"   - {route.path} ({route.methods if hasattr(route, 'methods') else 'N/A'})")
        
        # Test 4: Import main app
        print("\n4. Testing main app import...")
        from main import app
        print(f"   ✅ Main app imported successfully")
        print(f"   Routes in main app: {len(app.routes)}")
        
        # Test 5: Check driver routes in main app
        print("\n5. Checking driver routes in main app...")
        main_driver_routes = [route for route in app.routes if hasattr(route, 'path') and '/drivers' in route.path]
        print(f"   Driver routes in main app: {len(main_driver_routes)}")
        for route in main_driver_routes:
            print(f"   - {route.path} ({route.methods if hasattr(route, 'methods') else 'N/A'})")
        
        # Test 6: Check for any conflicts
        print("\n6. Checking for route conflicts...")
        all_paths = [route.path for route in app.routes if hasattr(route, 'path')]
        duplicate_paths = [path for path in all_paths if all_paths.count(path) > 1]
        if duplicate_paths:
            print(f"   ⚠️  Duplicate paths found: {duplicate_paths}")
        else:
            print(f"   ✅ No duplicate paths found")
        
        # Test 7: Check specific request-otp route
        print("\n7. Checking request-otp route specifically...")
        request_otp_routes = [route for route in app.routes if hasattr(route, 'path') and 'request-otp' in route.path]
        print(f"   Request-OTP routes found: {len(request_otp_routes)}")
        for route in request_otp_routes:
            print(f"   - {route.path} ({route.methods if hasattr(route, 'methods') else 'N/A'})")
        
    except Exception as e:
        print(f"   ❌ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    debug_routes()
