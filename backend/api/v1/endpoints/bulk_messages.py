from typing import List
from fastapi import APIRouter, Depends, HTTPException
from api.deps import get_manager_user
from schemas.bulk_message import BulkMessageCreate, BulkMessageResponse, BulkMessageTarget
from models.mongo_models import User, ServiceProvider, UserRole
from controllers.service_provider import get_all_service_providers
from utils.afromessage import send_sms
import logging

logger = logging.getLogger(__name__)

router = APIRouter(redirect_slashes=False)

@router.post("/send", response_model=BulkMessageResponse)
async def send_bulk_message(
    bulk_message: BulkMessageCreate,
    current_user: User = Depends(get_manager_user)
):
    """
    Send bulk SMS messages to users, service providers, or both.
    Admin/Manager only endpoint for sending promotional/announcement messages.
    
    Examples:
    - Send to all users: {"message": "Happy New Year!", "target": "users"}
    - Send to all service providers: {"message": "Merry Christmas!", "target": "service_providers"}
    - Send to everyone: {"message": "Holiday greetings!", "target": "all"}
    """
    try:
        recipients: List[str] = []
        
        # Fetch recipients based on target
        if bulk_message.target == BulkMessageTarget.USERS or bulk_message.target == BulkMessageTarget.ALL:
            # Get all regular users (exclude admin/manager roles) that are active
            users = await User.find({
                "role": UserRole.USER,
                "is_active": True
            }).to_list()
            for user in users:
                if user.phone_number:
                    recipients.append(user.phone_number)
            logger.info(f"Found {len(users)} active users to send message to")
        
        if bulk_message.target == BulkMessageTarget.SERVICE_PROVIDERS or bulk_message.target == BulkMessageTarget.ALL:
            # Get all active service providers
            providers = await get_all_service_providers(limit=10000)
            active_providers = [p for p in providers if p.is_active]
            for provider in active_providers:
                if provider.phone_number:
                    # Convert phone_number to string if it's an int
                    phone = str(provider.phone_number)
                    recipients.append(phone)
            logger.info(f"Found {len(active_providers)} active service providers to send message to")
        
        # Remove duplicates
        recipients = list(set(recipients))
        total_recipients = len(recipients)
        
        if total_recipients == 0:
            raise HTTPException(
                status_code=400,
                detail=f"No recipients found for target: {bulk_message.target.value}"
            )
        
        # Send SMS to all recipients
        successful_sends = 0
        failed_sends = 0
        
        logger.info(f"Starting bulk message send to {total_recipients} recipients")
        logger.info(f"Message content: {bulk_message.message[:100]}...")
        
        for phone_number in recipients:
            try:
                success = send_sms(phone_number, bulk_message.message)
                if success:
                    successful_sends += 1
                else:
                    failed_sends += 1
                    logger.warning(f"Failed to send SMS to {phone_number}")
            except Exception as e:
                failed_sends += 1
                logger.error(f"Error sending SMS to {phone_number}: {str(e)}")
        
        logger.info(f"Bulk message send completed. Success: {successful_sends}, Failed: {failed_sends}")
        
        return BulkMessageResponse(
            success=True,
            message="Bulk message sent successfully",
            total_recipients=total_recipients,
            successful_sends=successful_sends,
            failed_sends=failed_sends,
            target=bulk_message.target.value
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error sending bulk message: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to send bulk message: {str(e)}"
        )

