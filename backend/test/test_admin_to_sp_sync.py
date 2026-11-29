#!/usr/bin/env python3
"""
Test admin assignment and check if SP app can see the assigned order
"""

import requests

def test_admin_to_sp_sync():
    # Test admin assignment
    session = requests.Session()

    # Login as admin
    login_data = {'email': 'admin@washlink.com', 'password': 'admin123'}
    login_response = session.post('http://localhost:8000/api/v1/auth/admin/login', json=login_data)
    print(f'Admin login: {login_response.status_code}')

    if login_response.status_code == 200:
        # Get pending orders
        orders_response = session.get('http://localhost:8000/api/v1/orders')
        orders = orders_response.json()
        
        # Find a pending order
        pending_orders = [o for o in orders if o.get('status') == 'pending']
        if pending_orders:
            order_to_assign = pending_orders[0]
            print(f'Found pending order: {order_to_assign["id"]}')
            
            # Assign it
            assignment_data = {
                'provider_id': '68d2776cd0f0ef2b9d387f94',
                'driver_id': '68bb90f18fc00c4ae366c6b9'
            }
            
            assign_response = session.put(
                f'http://localhost:8000/api/v1/orders/{order_to_assign["id"]}/assign', 
                json=assignment_data
            )
            
            print(f'Assignment: {assign_response.status_code}')
            if assign_response.status_code == 200:
                print('✅ Assignment successful!')
                
                # Now test SP app API
                print('\n--- Testing SP App API ---')
                headers = {
                    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2OGQyNzc2Y2QwZjBlZjJiOWQzODdmOTQiLCJwcm92aWRlcl9pZCI6IjY4ZDI3NzZjZDBmMGVmMmI5ZDM4N2Y5NCIsInJvbGUiOiJzZXJ2aWNlX3Byb3ZpZGVyIiwiaXNfYWN0aXZlIjp0cnVlLCJleHAiOjE3NzQyMDk1MTZ9.u7_vJ9_-TwEHGEdZ7f0KUS_LBRSa-00MB2g2XlAk3oM'
                }
                
                sp_response = requests.get('http://localhost:8000/api/v1/orders/provider-orders', headers=headers)
                print(f'SP API response: {sp_response.status_code}')
                
                if sp_response.status_code == 200:
                    sp_orders = sp_response.json()
                    print(f'SP app sees {len(sp_orders)} orders')
                    
                    # Check if the newly assigned order is there
                    assigned_order_id = order_to_assign["id"]
                    found = any(order["id"] == assigned_order_id for order in sp_orders)
                    print(f'Newly assigned order {assigned_order_id} in SP app: {found}')
                    
                    if found:
                        print('✅ SYNC WORKING!')
                    else:
                        print('❌ SYNC BROKEN!')
                else:
                    print(f'❌ SP API failed: {sp_response.text}')
            else:
                print(f'❌ Assignment failed: {assign_response.text}')
        else:
            print('❌ No pending orders found')
    else:
        print('❌ Login failed')

if __name__ == "__main__":
    test_admin_to_sp_sync()
