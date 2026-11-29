"""Public configuration values for mobile app and marketing site."""

from fastapi import APIRouter

from core.config import settings

router = APIRouter()


@router.get("/public")
async def get_public_meta():
    return {
        "telegram_bot_url": (settings.TELEGRAM_BOT_URL or "").strip(),
    }
