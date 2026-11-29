"""
Script to test and diagnose the premium providers API issue on production.
This script will:
1. Test the production API endpoint
2. Test the local API endpoint
3. Show the exact error
4. Provide options to fix the issue
"""

import requests
import json

PRODUCTION_API = "https://api.washlinnk.com/api/v1"
LOCAL_API = "http://localhost:8000/api/v1"

def test_premium_providers_endpoint(api_url, api_name="API"):
    """Test the premium providers public endpoint"""
    print("=" * 60)
    print(f"Testing {api_name} - Premium Providers")
    print("=" * 60)
    
    url = f"{api_url}/premium-providers/public"
    print(f"\n🔍 Testing endpoint: {url}")
    
    try:
        response = requests.get(url, timeout=10)
        
        print(f"\n📊 Response Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ SUCCESS! Found {len(data)} premium providers")
            
            # Show first provider as sample
            if data:
                print("\n📦 Sample Provider:")
                provider = data[0]
                print(f"  - Company: {provider.get('company_name')}")
                print(f"  - Services: {len(provider.get('services', []))} services")
                if provider.get('services'):
                    print(f"  - First Service: {provider['services'][0].get('name')}")
            
            return True
            
        elif response.status_code == 500:
            print("❌ ERROR 500 - Server Error")
            error_data = response.json()
            print(f"\n📋 Error Details:")
            print(json.dumps(error_data, indent=2))
            
            if "APPROVED" in str(error_data):
                print("\n🔍 DIAGNOSIS:")
                print("   The error mentions 'APPROVED' which indicates the bug:")
                print("   The endpoint is using ProviderStatus.APPROVED")
                print("   But the correct enum value is ProviderStatus.ACTIVE")
                print("\n💡 FIX NEEDED:")
                print("   File: backend/api/v1/endpoints/premium_providers.py")
                print("   Line: ~59")
                print("   Change: ProviderStatus.APPROVED → ProviderStatus.ACTIVE")
            
            return False
        else:
            print(f"⚠️  Unexpected status code: {response.status_code}")
            print(response.text)
            return False
            
    except requests.exceptions.Timeout:
        print("❌ Request timed out - server might be down")
        return False
    except requests.exceptions.ConnectionError:
        print("❌ Connection error - cannot reach the server")
        return False
    except Exception as e:
        print(f"❌ Unexpected error: {str(e)}")
        return False


def test_items_endpoint():
    """Test the items endpoint to verify general API health"""
    print("\n" + "=" * 60)
    print("Testing General API Health (Items Endpoint)")
    print("=" * 60)
    
    url = f"{PRODUCTION_API}/items/public"
    print(f"\n🔍 Testing endpoint: {url}")
    
    try:
        response = requests.get(url, timeout=10)
        print(f"📊 Response Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ API is working! Found {len(data)} items")
            return True
        else:
            print(f"⚠️  Status: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return False


if __name__ == "__main__":
    print("\n🚀 Production API Diagnostic Script")
    print("=" * 60)
    
    # Test general API health first
    api_healthy = test_items_endpoint()
    
    # Test production premium providers endpoint
    print("\n")
    production_premium_working = test_premium_providers_endpoint(PRODUCTION_API, "PRODUCTION")
    
    # Test local premium providers endpoint
    print("\n")
    local_premium_working = test_premium_providers_endpoint(LOCAL_API, "LOCAL (localhost:8000)")
    
    # Summary
    print("\n" + "=" * 60)
    print("SUMMARY")
    print("=" * 60)
    print(f"✅ General API Health (Production): {'Working' if api_healthy else 'Failed'}")
    print(f"{'✅' if production_premium_working else '❌'} Production Premium Providers: {'Working' if production_premium_working else 'Failed'}")
    print(f"{'✅' if local_premium_working else '❌'} Local Premium Providers: {'Working' if local_premium_working else 'Failed'}")
    
    if local_premium_working and not production_premium_working:
        print("\n💡 RESULT:")
        print("   ✅ Local backend is working correctly (has the fix)")
        print("   ❌ Production backend has the bug")
        print("\n📝 RECOMMENDATION:")
        print("   Deploy the fix from local to production server")
    elif not production_premium_working:
        print("\n📝 NEXT STEPS:")
        print("1. Access your production server (SSH or file manager)")
        print("2. Edit: backend/api/v1/endpoints/premium_providers.py")
        print("3. Find line ~59 with: ProviderStatus.APPROVED")
        print("4. Change to: ProviderStatus.ACTIVE")
        print("5. Restart the backend service")
        print("6. Run this script again to verify the fix")
    
    print("\n" + "=" * 60)
