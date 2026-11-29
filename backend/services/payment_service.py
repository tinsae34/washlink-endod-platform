from typing import Dict, Any, Optional, List
from fastapi import HTTPException
from models.mongo_models import Payment, PaymentStatus, PaymentMethod, PaymentScope
from models.mongo_models import Order, OrderStatus
from models.mongo_models import User, ProviderSubscription, PremiumServiceProvider
from services.payment_gateways.chapa import ChapaPaymentGateway
from services.payment_gateways.telebirr import TelebirrPaymentGateway
from core.config import get_settings
from beanie import PydanticObjectId
import logging
from datetime import datetime

logger = logging.getLogger(__name__)
settings = get_settings()

class PaymentService:
    def __init__(self):
        # Initialize payment gateways with settings
        self.chapa_gateway = ChapaPaymentGateway(
            secret_key=getattr(settings, 'CHAPA_SECRET_KEY' ),
            public_key=getattr(settings, 'CHAPA_PUBLIC_KEY' ),
            webhook_secret=getattr(settings, 'CHAPA_WEBHOOK_SECRET' )
        )
        self.telebirr_gateway = TelebirrPaymentGateway(
            app_id=getattr(settings, 'TELEBIRR_APP_ID', ''),
            app_key=getattr(settings, 'TELEBIRR_APP_KEY', '')
        )

    async def initiate_payment(
        self, 
        order_id: str, 
        payment_method: PaymentMethod,
        user: User,
        return_url: Optional[str] = None
    ) -> Dict[str, Any]:
        """Initiate payment for an order"""
        
        # Convert order_id to PydanticObjectId if string
        try:
            oid = PydanticObjectId(order_id)
        except:
            raise HTTPException(status_code=400, detail="Invalid order ID format")

        # Get order details
        order = await Order.get(oid)
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        
        # Check if user owns the order or is admin/manager
        if order.user_id != user.id and not user.has_admin_access:
            raise HTTPException(status_code=403, detail="Not authorized to pay for this order")
        
        # Check if order already has a completed payment
        existing_payment = await Payment.find_one(
            Payment.order_id == oid,
            Payment.status == PaymentStatus.COMPLETED
        )
        
        if existing_payment:
            raise HTTPException(status_code=400, detail="Order already paid")

        # Get the order amount (use subtotal as price_tag defaults to 0)
        order_amount = order.price_tag if order.price_tag > 0 else order.subtotal
        
        # Create payment record
        payment = Payment(
            order_id=oid,
            user_id=user.id,
            amount=order_amount,
            payment_method=payment_method,
            status=PaymentStatus.PENDING
        )
        
        await payment.create()

        # Prepare customer data
        # Use user email if valid, otherwise use default
        user_email = user.email if user.email and "@" in user.email else "customer@washlink.com"
        
        customer_data = {
            "email": user_email,
            "first_name": user.full_name.split()[0] if user.full_name else "Customer",
            "last_name": " ".join(user.full_name.split()[1:]) if len(user.full_name.split()) > 1 else "Name",
            "phone_number": user.phone_number if user.phone_number else "0911000000"
        }

        try:
            # Initiate payment with selected gateway
            if payment_method == PaymentMethod.CHAPA:
                result = await self.chapa_gateway.initiate_payment(
                    amount=order_amount,
                    order_id=order_id,
                    return_url=return_url,
                    customer_data=customer_data
                )
            elif payment_method == PaymentMethod.TELEBIRR:
                result = await self.telebirr_gateway.initiate_payment(
                    amount=order_amount,
                    order_id=order_id,
                    return_url=return_url,
                    customer_data=customer_data
                )
            else:
                raise HTTPException(status_code=400, detail="Unsupported payment method")

            # Update payment with external reference
            if result.get("status") == "success":
                payment.external_transaction_id = result.get("transaction_reference")
                await payment.save()
                
                return {
                    "status": "success",
                    "payment_url": result.get("payment_url"),
                    "transaction_reference": result.get("transaction_reference"),
                    "message": result.get("message"),
                    "payment_id": str(payment.id)
                }
            else:
                payment.status = PaymentStatus.FAILED
                await payment.save()
                raise HTTPException(status_code=500, detail=result.get("message", "Payment initiation failed"))

        except Exception as e:
            payment.status = PaymentStatus.FAILED
            await payment.save()
            logger.error(f"Payment initiation failed for order {order_id}: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    async def initiate_subscription_payment(
        self,
        subscription_id: str,
        amount: float,
        payment_method: PaymentMethod,
        provider: PremiumServiceProvider,
        return_url: Optional[str] = None
    ) -> Dict[str, Any]:
        """Initiate payment for a subscription"""
        try:
            sid = PydanticObjectId(subscription_id)
            subscription = await ProviderSubscription.get(sid)
            if not subscription:
                raise HTTPException(status_code=404, detail="Subscription not found")

            # Create payment record
            payment = Payment(
                scope=PaymentScope.SUBSCRIPTION,
                subscription_id=sid,
                provider_id=provider.id,
                user_id=provider.id, # Using provider ID as user_id for simplicity, or we should use the contact person's user ID if available
                amount=amount,
                payment_method=payment_method,
                status=PaymentStatus.PENDING
            )
            
            await payment.create()

            # Prepare customer data
            customer_data = {
                "email": provider.contact_person_email,
                "first_name": provider.contact_person_name.split()[0],
                "last_name": " ".join(provider.contact_person_name.split()[1:]) if len(provider.contact_person_name.split()) > 1 else "Provider",
                "phone_number": provider.contact_person_phone
            }

            # Initiate payment with gateway
            if payment_method == PaymentMethod.CHAPA:
                result = await self.chapa_gateway.initiate_payment(
                    amount=amount,
                    order_id=str(sid), # Using subscription ID as order_id for gateway
                    return_url=return_url,
                    customer_data=customer_data
                )
            elif payment_method == PaymentMethod.TELEBIRR:
                result = await self.telebirr_gateway.initiate_payment(
                    amount=amount,
                    order_id=str(sid),
                    return_url=return_url,
                    customer_data=customer_data
                )
            else:
                raise HTTPException(status_code=400, detail="Unsupported payment method")

            if result.get("status") == "success":
                payment.external_transaction_id = result.get("transaction_reference")
                await payment.save()
                
                return {
                    "status": "success",
                    "payment_url": result.get("payment_url"),
                    "transaction_reference": result.get("transaction_reference"),
                    "message": result.get("message"),
                    "payment_id": str(payment.id)
                }
            else:
                payment.status = PaymentStatus.FAILED
                await payment.save()
                raise HTTPException(status_code=500, detail=result.get("message", "Payment initiation failed"))

        except Exception as e:
            logger.error(f"Subscription payment initiation failed: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    async def verify_payment(
        self, 
        transaction_id: str, 
        payment_method: PaymentMethod
    ) -> Dict[str, Any]:
        """Verify payment status"""
        
        try:
            if payment_method == PaymentMethod.CHAPA:
                result = await self.chapa_gateway.verify_payment(transaction_id)
            elif payment_method == PaymentMethod.TELEBIRR:
                result = await self.telebirr_gateway.verify_payment(transaction_id)
            else:
                raise HTTPException(status_code=400, detail="Unsupported payment method")

            # Update payment record if verification successful
            if result.get("status") == "success":
                logger.info(f"Payment verification successful, looking for transaction: {transaction_id}")
                
                payment = await Payment.find_one(
                    Payment.external_transaction_id == transaction_id
                )
                
                if payment:
                    payment_status = result.get("payment_status", "").lower()
                    logger.info(f"Payment found with status: {payment_status}")
                    
                    if payment_status in ["success", "completed", "paid"]:
                        logger.info(f"Marking payment as COMPLETED and updating order status")
                        
                        payment.status = PaymentStatus.COMPLETED
                        payment.gateway_reference = result.get("reference")
                        payment.completed_at = datetime.utcnow()
                        await payment.save()
                        
                        # Handle Order Payment
                        if payment.scope == PaymentScope.ORDER and payment.order_id:
                            order = await Order.get(payment.order_id)
                            if order:
                                order.status = OrderStatus.ACCEPTED
                                await order.save()
                                logger.info(f"Order {order.id} status updated to ACCEPTED")

                        # Handle Subscription Payment
                        elif payment.scope == PaymentScope.SUBSCRIPTION and payment.subscription_id:
                            subscription = await ProviderSubscription.get(payment.subscription_id)
                            if subscription:
                                subscription.status = "active"
                                subscription.start_date = datetime.utcnow()
                                # Extend end date logic could be here or done at creation
                                await subscription.save()
                                
                                # Update Provider
                                provider = await PremiumServiceProvider.get(payment.provider_id)
                                if provider:
                                    provider.subscription_status = "active"
                                    # provider.subscription_expiry = subscription.end_date
                                    await provider.save()
                                logger.info(f"Subscription {subscription.id} activated")
                        
                        return {
                            "status": "completed",
                            "message": "Payment verified successfully",
                            "amount": result.get("amount"),
                            "reference": result.get("reference")
                        }
                    else:
                        logger.info(f"Payment status is {payment_status}, marking as FAILED")
                        payment.status = PaymentStatus.FAILED
                        await payment.save()
                        return {
                            "status": "failed",
                            "message": f"Payment verification failed - status: {payment_status}"
                        }
                else:
                    logger.error(f"No payment found for transaction: {transaction_id}")
                    return {
                        "status": "error",
                        "message": "Payment record not found"
                    }
            
            return result

        except Exception as e:
            logger.error(f"Payment verification failed for transaction {transaction_id}: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    async def handle_callback(
        self, 
        callback_data: Dict[str, Any], 
        payment_method: PaymentMethod
    ) -> Dict[str, Any]:
        """Handle payment gateway callback"""
        
        try:
            if payment_method == PaymentMethod.CHAPA:
                result = await self.chapa_gateway.handle_callback(callback_data)
            elif payment_method == PaymentMethod.TELEBIRR:
                result = await self.telebirr_gateway.handle_callback(callback_data)
            else:
                return {"status": "error", "message": "Unsupported payment method"}

            # Find and update payment record
            transaction_id = result.get("transaction_id")
            if transaction_id:
                payment = await Payment.find_one(
                    Payment.external_transaction_id == transaction_id
                )
                
                if payment:
                    status = result.get("status", "").lower()
                    if status in ["success", "completed", "paid"]:
                        payment.status = PaymentStatus.COMPLETED
                        payment.gateway_reference = result.get("reference")
                        payment.completed_at = datetime.utcnow()
                        await payment.save()
                        
                        # Handle Order Payment
                        if payment.scope == PaymentScope.ORDER and payment.order_id:
                            order = await Order.get(payment.order_id)
                            if order:
                                order.status = OrderStatus.ACCEPTED
                                await order.save()

                        # Handle Subscription Payment
                        elif payment.scope == PaymentScope.SUBSCRIPTION and payment.subscription_id:
                             subscription = await ProviderSubscription.get(payment.subscription_id)
                             if subscription:
                                subscription.status = "active"
                                await subscription.save()
                                
                                provider = await PremiumServiceProvider.get(payment.provider_id)
                                if provider:
                                    provider.subscription_status = "active"
                                    await provider.save()
                        
                        return {"status": "success", "message": "Payment processed successfully"}
                    else:
                        payment.status = PaymentStatus.FAILED
                        await payment.save()
                        return {"status": "failed", "message": "Payment failed"}

            return {"status": "error", "message": "Payment record not found"}

        except Exception as e:
            logger.error(f"Callback processing failed: {e}")
            return {"status": "error", "message": str(e)}

    async def get_payment_by_order(self, order_id: str) -> Optional[Payment]:
        """Get payment record for an order"""
        try:
            oid = PydanticObjectId(order_id)
            return await Payment.find_one(Payment.order_id == oid)
        except:
            return None

    async def get_user_payments(self, user_id: PydanticObjectId) -> List[Payment]:
        """Get all payments for a user"""
        return await Payment.find(Payment.user_id == user_id).to_list()

    async def get_all_payments(self) -> List[Payment]:
        """Get all payments (admin only)"""
        return await Payment.find_all().to_list()

# Global instance
payment_service = PaymentService()