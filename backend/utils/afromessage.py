import httpx
import os
import requests
from core.config import get_settings
import logging

logger = logging.getLogger(__name__)

def send_otp(mobile: str) -> dict:
    settings = get_settings()

    if not mobile:
        return {
            "ResponseCode": "401",
            "Result": "false",
            "ResponseMsg": "Mobile number is required!"
        }

    params = {
        "from": settings.AFRO_MESSAGE_IDENTIFIER_ID,
        "sender": settings.AFRO_MESSAGE_SENDER_NAME,
        "to": mobile,
        "ps": "",
        "sb": settings.AFRO_MESSAGE_SB,
        "sa": settings.AFRO_MESSAGE_SA,
        "ttl": settings.AFRO_MESSAGE_TTL,
        "len": settings.AFRO_MESSAGE_LEN,
        "t": settings.AFRO_MESSAGE_T,
        "callback": settings.AFRO_MESSAGE_CALLBACK,
    }

    headers = {
        "Authorization": f"Bearer {settings.AFRO_MESSAGE_API_KEY}"
    }

    try:
        response = httpx.get(
            f"{settings.AFRO_MESSAGE_BASE_URL}/challenge",
            headers=headers,
            params=params,
            timeout=10
        )
        response.raise_for_status()

        try:
            data = response.json()
        except ValueError:
            return {
                "ResponseCode": "500",
                "Result": "false",
                "ResponseMsg": "Invalid JSON response from OTP provider"
            }

        if data.get("acknowledge") == "success":
            return {
                "ResponseCode": "200",
                "Result": "true",
                "ResponseMsg": "Check your message!"
            }
        else:
            return {
                "ResponseCode": "200",
                "Result": "false",
                "ResponseMsg": "Please try again!"
            }

    except httpx.HTTPError as e:
        logger.error(f"OTP sending failed: {e}")
        return {
            "ResponseCode": "500",
            "Result": "false",
            "ResponseMsg": f"HTTP error occurred: {str(e)}"
        }


def verify_otp(to: str, code: str) -> bool:# def  the function  of  the verify otp   has code ( to the user )  the user  is string , and also  the code   is string 
    token = os.getenv("AFRO_MESSAGE_API_KEY")  # Make sure this env var is set with your API key
    base_url = 'https://api.afromessage.com/api/verify'
    headers = {'Authorization': f'Bearer {token}'}
    url = f'{base_url}?to={to}&code={code}'

    try:
        response = requests.get(url, headers=headers, timeout=10)
        if response.status_code == 200:
            data = response.json()
            if data.get('acknowledge') == 'success':
                return True
            else:
                logger.warning(f"OTP verification failed: {data}")
                return False
        else:
            logger.error(f"HTTP error verifying OTP: {response.status_code} {response.text}")
            return False
    except Exception as e:
        logger.error(f"Exception during OTP verification: {e}")
        return False

def send_sms(phone_number: str, message: str) -> bool:
    """
    Send a regular SMS message via AfroMessage API
    Uses the same credentials and pattern as the working OTP service
    """
    settings = get_settings()
    
    if not phone_number or not message:
        logger.error("Phone number and message are required for SMS")
        return False
    
    # Format phone number (ensure it starts with country code)
    formatted_phone = str(phone_number).strip()
    if not formatted_phone.startswith('251'):
        formatted_phone = '251' + formatted_phone.lstrip('0')
    
    try:
        # Use the same token as OTP service (hardcoded working token)
        token = "eyJhbGciOiJIUzI1NiJ9.eyJpZGVudGlmaWVyIjoidWp3V1dYNWlDRU81ZkE4TjczQ3NKN29Jek52YlRodWMiLCJleHAiOjE4ODYxNTU5MzksImlhdCI6MTcyODM4OTUzOSwianRpIjoiNWMzMWE2OTYtYjNhNi00NWVkLTk3ZmUtYTk4ZGZmY2ZiYWJmIn0._0QVF8dLEkS0TQKEe8JHtXxqoe8D1YcrKG7mgEPviHI"
        
        # Use same from_id and sender as OTP service
        from_id = settings.AFRO_MESSAGE_IDENTIFIER_ID or "e80ad9d8-adf3-463f-80f4-7c4b39f7f164"
        sender = settings.AFRO_MESSAGE_SENDER_NAME or "Endode"
        
        # Use the send endpoint for regular SMS
        url = f"{settings.AFRO_MESSAGE_BASE_URL}/send"
        
        params = {
            "from": from_id,
            "sender": sender,
            "to": formatted_phone,
            "message": message
        }
        
        headers = {
            "Authorization": f"Bearer {token}"
        }
        
        logger.info(f"📱 Attempting to send SMS to {formatted_phone}")
        logger.info(f"🔗 URL: {url}")
        logger.info(f"📝 Message preview: {message[:100]}...")
        logger.info(f"📦 Params: {params}")
        
        response = httpx.get(
            url,
            headers=headers,
            params=params,
            timeout=10
        )
        
        logger.info(f"📊 Response Status: {response.status_code}")
        logger.info(f"📄 Response Body: {response.text}")
        
        if response.status_code == 200:
            try:
                data = response.json()
                logger.info(f"📦 Response JSON: {data}")
                
                if data.get("acknowledge") == "success":
                    logger.info(f"✅ SMS sent successfully to {formatted_phone}")
                    return True
                else:
                    logger.error(f"❌ Failed to send SMS - API response: {data}")
                    return False
            except ValueError as json_error:
                logger.error(f"❌ Invalid JSON response from SMS provider: {response.text}")
                logger.error(f"JSON parse error: {json_error}")
                return False
        else:
            logger.error(f"❌ SMS failed with status {response.status_code}: {response.text}")
            return False
            
    except httpx.HTTPError as e:
        logger.error(f"❌ HTTP error sending SMS: {e}")
        if hasattr(e, 'response') and e.response:
            logger.error(f"Response: {e.response.text}")
        return False
    except Exception as e:
        logger.error(f"❌ Exception during SMS sending: {e}")
        logger.exception(e)  # Log full traceback
        return False
