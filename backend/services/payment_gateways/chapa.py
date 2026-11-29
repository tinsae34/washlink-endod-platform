import httpx
import logging
import time
from typing import Dict, Any
from services.payment_gateways.base_payment import BasePaymentGateway

logger = logging.getLogger(__name__)

class ChapaPaymentGateway(BasePaymentGateway):
    def __init__(self, secret_key: str, public_key:str, webhook_secret: str, base_url: str = "https://api.chapa.co/v1"):
        self.secret_key = secret_key
        self.public_key = public_key
        self.webhook_secret = webhook_secret
        self.base_url = base_url
        self.headers = {
            "Authorization": f"Bearer {secret_key}",
            "Content-Type": "application/json"
        }

    async def initiate_payment(self, amount: float, order_id: int, return_url: str = None, customer_data: Dict = None) -> Dict[str, Any]:
        """Initiate Chapa payment"""
        # Default customer data if not provided
        if not customer_data:
            customer_data = {
                "email": "customer@washlink.com",
                "first_name": "User",
                "last_name": "Name",
                "phone_number": "0911000000"
            }

        # Ensure email is always present and valid (required by Chapa)
        email = customer_data.get("email", "customer@washlink.com")
        
        # Debug: Log the original email
        logger.info(f"Original email from customer_data: {email}")
        
        # Use a very simple, guaranteed valid email for Chapa
        email = "test@example.com"
        
        # Debug: Log the final email
        logger.info(f"Final email being sent to Chapa: {email}")
        
        # Generate unique transaction reference
        tx_ref = f"washlink-{order_id}-{int(time.time())}"

        payload = {
            "amount": str(amount),  # Chapa expects string
            "currency": "ETB",
            "first_name": customer_data.get("first_name", "User"),
            "last_name": customer_data.get("last_name", "Name"),
            "phone_number": customer_data.get("phone_number", "0911000000"),
            "tx_ref": tx_ref,
            "customization": {
                "title": "WashLink",  # Max 16 characters
                "description": f"Order {str(order_id)[:8]}"  # Only letters, numbers, spaces, dots, hyphens, underscores
            }
        }
        
        # Ensure callback_url always points to production API
        payload["callback_url"] = "https://api.washlinnk.com/api/v1/payments/chapa/callback"
        
        # Only add return_url if it's a valid HTTP URL
        # For deep links, we'll handle redirect differently
        if return_url and return_url.startswith("http"):
            payload["return_url"] = return_url

        logger.info(f"Initiating Chapa payment with payload: {payload}")

        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.base_url}/transaction/initialize",
                    headers=self.headers,
                    json=payload,
                    timeout=30
                )
                
                # Log response for debugging
                logger.info(f"Chapa API response status: {response.status_code}")
                
                response.raise_for_status()
                data = response.json()
                
                logger.info(f"Chapa API response data: {data}")
                
                if data.get("status") == "success":
                    return {
                        "status": "success",
                        "payment_url": data.get("data", {}).get("checkout_url"),
                        "transaction_reference": tx_ref,
                        "message": "Payment initiated successfully"
                    }
                else:
                    return {
                        "status": "error",
                        "message": data.get("message", "Payment initiation failed")
                    }
                    
        except httpx.HTTPStatusError as e:
            error_detail = e.response.text if hasattr(e, 'response') else str(e)
            logger.error(f"Chapa API error: {e.response.status_code} - {error_detail}")
            raise Exception(f"Payment initiation failed: {e.response.status_code} - {error_detail}")
        except httpx.HTTPError as e:
            logger.error(f"Chapa payment initiation failed: {e}")
            raise Exception(f"Payment initiation failed: {str(e)}")

    async def verify_payment(self, transaction_id: str) -> Dict[str, Any]:
        """Verify Chapa payment"""
        try:
            logger.info(f"Verifying Chapa payment for transaction: {transaction_id}")
            
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"{self.base_url}/transaction/verify/{transaction_id}",
                    headers=self.headers,
                    timeout=30
                )
                response.raise_for_status()
                data = response.json()
                
                logger.info(f"Chapa verification response: {data}")
                
                if data.get("status") == "success":
                    payment_data = data.get("data", {})
                    payment_status = payment_data.get("status")
                    
                    logger.info(f"Chapa payment status: {payment_status}")
                    
                    return {
                        "status": "success",
                        "payment_status": payment_status,
                        "amount": payment_data.get("amount"),
                        "currency": payment_data.get("currency"),
                        "reference": payment_data.get("reference"),
                        "tx_ref": payment_data.get("tx_ref")
                    }
                else:
                    logger.error(f"Chapa verification failed: {data}")
                    return {
                        "status": "error",
                        "message": data.get("message", "Payment verification failed")
                    }
                    
        except httpx.HTTPError as e:
            logger.error(f"Chapa payment verification failed: {e}")
            raise Exception(f"Payment verification failed: {str(e)}")

    async def handle_callback(self, callback_data: Dict[str, Any]) -> Dict[str, Any]:
        """Handle Chapa callback"""
        # Process the callback data according to Chapa's webhook format
        return {
            "status": callback_data.get("status"),
            "transaction_id": callback_data.get("trx_ref"),
            "amount": callback_data.get("amount"),
            "reference": callback_data.get("reference"),
            "currency": callback_data.get("currency", "ETB")
        }