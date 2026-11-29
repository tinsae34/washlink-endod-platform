#!/usr/bin/env python3
"""
Test SP app API to see if it can fetch orders
"""

import requests

def test_sp_api():
    # Test SP app API directly (you may need to get a fresh token)
    headers = {
        'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2OGQyNzc2Y2QwZjBlZjJiOWQzODdmOTQiLCJwcm92aWRlcl9pZCI6IjY4ZDI3NzZjZDBmMGVmMmI5ZDM4N2Y5NCIsInJvbGUiOiJzZXJ2aWNlX3Byb3ZpZGVyIiwiaXNfYWN0aXZlIjp0cnVlLCJleHAiOjE3NzQyMDk1MTZ9.u7_vJ9_-TwEHGEdZ7f0KUS_LBRSa-00MB2g2XlAk3oM'
    }

    try:
        response = requests.get('http://localhost:8000/api/v1/orders/provider-orders?skip=0&limit=100', headers=headers)
        print(f'SP API Response: {response.status_code}')
        
        if response.status_code == 200:
            orders = response.json()
            print(f'✅ SP app can fetch {len(orders)} orders')
            for i, order in enumerate(orders[:3]):  # Show first 3
                print(f'   Order {i+1}: {order["id"]}, status={order["status"]}, items={len(order["items"])}')
        else:
            print(f'❌ SP API failed: {response.text}')
            
    except Exception as e:
        print(f'❌ Request failed: {e}')

if __name__ == "__main__":
    test_sp_api()
