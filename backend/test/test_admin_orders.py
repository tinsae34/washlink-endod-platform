#!/usr/bin/env python3
"""
Test admin panel orders API
"""

import requests

def test_admin_orders():
    # Test admin panel orders API
    session = requests.Session()

    # Login as admin
    login_data = {'email': 'admin@washlink.com', 'password': 'admin123'}
    login_response = session.post('http://localhost:8000/api/v1/auth/admin/login', json=login_data)
    print(f'Admin login: {login_response.status_code}')

    if login_response.status_code == 200:
        # Try to get orders
        orders_response = session.get('http://localhost:8000/api/v1/orders')
        print(f'Orders response: {orders_response.status_code}')
        
        if orders_response.status_code == 200:
            orders = orders_response.json()
            print(f'✅ Admin panel found {len(orders)} orders')
            if orders:
                print(f'   First order: {orders[0].get("id")}, status: {orders[0].get("status")}')
        else:
            print(f'❌ Orders failed: {orders_response.text[:200]}')
    else:
        print(f'❌ Login failed: {login_response.text}')

if __name__ == "__main__":
    test_admin_orders()
