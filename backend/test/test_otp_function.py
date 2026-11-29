#!/usr/bin/env python3
"""
Test script to check the OTP function
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

def test_otp_function():
    print("Testing OTP function...")
    
    try:
        from utils.otp_service import send_otp_sms, generate_otp
        print(f"send_otp_sms function: {send_otp_sms}")
        print(f"send_otp_sms type: {type(send_otp_sms)}")
        print(f"send_otp_sms signature: {send_otp_sms.__doc__}")
        
        # Test generating OTP
        otp_code = generate_otp()
        print(f"Generated OTP: {otp_code}")
        
        # Test calling the function (without actually sending)
        print("Function imported successfully")
        
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_otp_function()
