# Backend Improvements for Mesaqa Platform

## Overview
This document outlines backend improvements to enhance performance, scalability, and real-time capabilities.

## Completed Improvements

### 1. Project Structure ✅
Current structure is well-organized with:
- Modular API endpoints
- Separated concerns (models, schemas, services, controllers)
- FastAPI best practices

## Pending Improvements

### 1. WebSocket Integration for Real-Time Updates

#### Implementation Plan
```python
# File: api/v1/endpoints/websocket.py

from fastapi import WebSocket, WebSocketDisconnect, Depends
from typing import Dict, List
import json

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {}
    
    async def connect(self, websocket: WebSocket, user_id: str):
        await websocket.accept()
        if user_id not in self.active_connections:
            self.active_connections[user_id] = []
        self.active_connections[user_id].append(websocket)
    
    def disconnect(self, websocket: WebSocket, user_id: str):
        if user_id in self.active_connections:
            self.active_connections[user_id].remove(websocket)
            if not self.active_connections[user_id]:
                del self.active_connections[user_id]
    
    async def send_personal_message(self, message: dict, user_id: str):
        if user_id in self.active_connections:
            for connection in self.active_connections[user_id]:
                await connection.send_json(message)
    
    async def broadcast(self, message: dict):
        for user_connections in self.active_connections.values():
            for connection in user_connections:
                await connection.send_json(message)

manager = ConnectionManager()

@router.websocket("/ws/{user_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    user_id: str
):
    await manager.connect(websocket, user_id)
    try:
        while True:
            data = await websocket.receive_text()
            # Handle incoming messages
            await websocket.send_json({
                "type": "ping",
                "message": "Connected"
            })
    except WebSocketDisconnect:
        manager.disconnect(websocket, user_id)
```

### 2. Redis Caching Layer

#### Installation
```bash
pip install redis aioredis
```

#### Implementation
```python
# File: core/cache.py

from redis import asyncio as aioredis
from typing import Optional, Any
import json
from core.config import settings

class CacheService:
    def __init__(self):
        self.redis: Optional[aioredis.Redis] = None
    
    async def connect(self):
        self.redis = await aioredis.from_url(
            settings.REDIS_URL,
            encoding="utf-8",
            decode_responses=True
        )
    
    async def disconnect(self):
        if self.redis:
            await self.redis.close()
    
    async def get(self, key: str) -> Optional[Any]:
        if not self.redis:
            return None
        
        value = await self.redis.get(key)
        if value:
            return json.loads(value)
        return None
    
    async def set(
        self,
        key: str,
        value: Any,
        expire: int = 300  # 5 minutes default
    ):
        if not self.redis:
            return
        
        await self.redis.set(
            key,
            json.dumps(value),
            ex=expire
        )
    
    async def delete(self, key: str):
        if not self.redis:
            return
        await self.redis.delete(key)
    
    async def invalidate_pattern(self, pattern: str):
        if not self.redis:
            return
        keys = await self.redis.keys(pattern)
        if keys:
            await self.redis.delete(*keys)

cache = CacheService()
```

### 3. Background Tasks with Celery

#### Installation
```bash
pip install celery[redis]
```

#### Implementation
```python
# File: core/celery_app.py

from celery import Celery
from core.config import settings

celery_app = Celery(
    "mesaqa",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND
)

celery_app.conf.task_routes = {
    "tasks.send_notification": "notifications",
    "tasks.process_payment": "payments",
    "tasks.update_analytics": "analytics",
}

celery_app.conf.update(
    task_serializer='json',
    accept_content=['json'],
    result_serializer='json',
    timezone='Africa/Addis_Ababa',
    enable_utc=True,
)
```

```python
# File: tasks/notifications.py

from core.celery_app import celery_app
from services.notification_service import send_push_notification

@celery_app.task(name="tasks.send_notification")
def send_notification_task(user_id: str, title: str, body: str):
    """Background task for sending notifications"""
    return send_push_notification(user_id, title, body)

@celery_app.task(name="tasks.send_order_status_update")
def send_order_status_update(order_id: str, status: str):
    """Send order status update to user"""
    # Implementation
    pass
```

### 4. Database Optimization

#### Add Indexes
```python
# File: db/models/__init__.py

# Add to User model
class User(Document):
    phone: str = Field(..., index=True)
    email: Optional[str] = Field(None, index=True)
    telegram_id: Optional[str] = Field(None, index=True)
    
    class Settings:
        indexes = [
            "phone",
            [("phone", pymongo.ASCENDING), ("active", pymongo.DESCENDING)],
        ]

# Add to Order model
class Order(Document):
    user_id: str = Field(..., index=True)
    status: str = Field(..., index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow, index=True)
    
    class Settings:
        indexes = [
            "user_id",
            "status",
            [("user_id", pymongo.ASCENDING), ("created_at", pymongo.DESCENDING)],
            [("status", pymongo.ASCENDING), ("created_at", pymongo.DESCENDING)],
        ]
```

### 5. Rate Limiting

#### Implementation
```python
# File: core/rate_limit.py

from fastapi import Request, HTTPException
from datetime import datetime, timedelta
from typing import Dict
import asyncio

class RateLimiter:
    def __init__(self, max_requests: int = 100, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.requests: Dict[str, list] = {}
    
    async def check_rate_limit(self, identifier: str):
        now = datetime.utcnow()
        
        if identifier not in self.requests:
            self.requests[identifier] = []
        
        # Remove old requests outside the window
        self.requests[identifier] = [
            req_time for req_time in self.requests[identifier]
            if now - req_time < timedelta(seconds=self.window_seconds)
        ]
        
        if len(self.requests[identifier]) >= self.max_requests:
            raise HTTPException(
                status_code=429,
                detail="Too many requests. Please try again later."
            )
        
        self.requests[identifier].append(now)

rate_limiter = RateLimiter()

# Usage in routes
@router.get("/orders")
async def get_orders(request: Request):
    await rate_limiter.check_rate_limit(request.client.host)
    # ... rest of the endpoint
```

### 6. API Response Pagination

```python
# File: schemas/pagination.py

from pydantic import BaseModel
from typing import Generic, TypeVar, List

T = TypeVar('T')

class PaginatedResponse(BaseModel, Generic[T]):
    items: List[T]
    total: int
    page: int
    page_size: int
    total_pages: int
    has_next: bool
    has_prev: bool

def paginate(
    items: List[T],
    total: int,
    page: int = 1,
    page_size: int = 20
) -> PaginatedResponse[T]:
    total_pages = (total + page_size - 1) // page_size
    
    return PaginatedResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
        has_next=page < total_pages,
        has_prev=page > 1
    )

# Usage
@router.get("/menu", response_model=PaginatedResponse[MenuItem])
async def get_menu(page: int = 1, page_size: int = 20):
    total = await MenuItem.count()
    items = await MenuItem.find().skip((page - 1) * page_size).limit(page_size).to_list()
    return paginate(items, total, page, page_size)
```

### 7. Logging and Monitoring

```python
# File: core/logging.py

import logging
import sys
from loguru import logger
from core.config import settings

# Remove default handler
logger.remove()

# Add custom handlers
logger.add(
    sys.stdout,
    colorize=True,
    format="<green>{time:YYYY-MM-DD HH:mm:ss}</green> | <level>{level: <8}</level> | <cyan>{name}</cyan>:<cyan>{function}</cyan>:<cyan>{line}</cyan> - <level>{message}</level>",
    level="INFO" if settings.ENV == "production" else "DEBUG"
)

logger.add(
    "logs/app_{time:YYYY-MM-DD}.log",
    rotation="1 day",
    retention="30 days",
    compression="zip",
    format="{time:YYYY-MM-DD HH:mm:ss} | {level: <8} | {name}:{function}:{line} - {message}",
    level="INFO"
)

# Error logs
logger.add(
    "logs/error_{time:YYYY-MM-DD}.log",
    rotation="1 day",
    retention="90 days",
    compression="zip",
    level="ERROR"
)
```

### 8. Health Check Endpoint Enhancement

```python
# File: api/v1/endpoints/health.py

from fastapi import APIRouter, status
from pydantic import BaseModel
from datetime import datetime
from database import db
import httpx

router = APIRouter()

class HealthCheck(BaseModel):
    status: str
    timestamp: datetime
    database: str
    redis: str
    version: str

@router.get("/health", response_model=HealthCheck)
async def health_check():
    # Check database
    try:
        await db.client.admin.command('ping')
        db_status = "healthy"
    except Exception:
        db_status = "unhealthy"
    
    # Check Redis
    redis_status = "healthy"  # Implement actual check
    
    return HealthCheck(
        status="healthy" if db_status == "healthy" else "degraded",
        timestamp=datetime.utcnow(),
        database=db_status,
        redis=redis_status,
        version="1.0.0"
    )
```

### 9. Update requirements.txt

```txt
# Add to requirements.txt
redis>=5.0.0
celery[redis]>=5.3.0
loguru>=0.7.0
prometheus-client>=0.19.0
```

### 10. Environment Variables

```bash
# Add to .env
REDIS_URL=redis://localhost:6379
CELERY_BROKER_URL=redis://localhost:6379/0
CELERY_RESULT_BACKEND=redis://localhost:6379/0
ENABLE_RATE_LIMITING=true
LOG_LEVEL=INFO
```

## Testing Improvements

### 1. Add pytest fixtures

```python
# File: test/conftest.py

import pytest
from httpx import AsyncClient
from main import app

@pytest.fixture
async def client():
    async with AsyncClient(app=app, base_url="http://test") as ac:
        yield ac

@pytest.fixture
async def auth_client(client):
    # Create test user and authenticate
    # Return authenticated client
    pass
```

### 2. Add integration tests

```python
# File: test/test_orders.py

import pytest

@pytest.mark.asyncio
async def test_create_order(auth_client):
    response = await auth_client.post(
        "/api/orders",
        json={
            "items": [{"id": "item1", "quantity": 2}],
            "delivery_address": "Test Address"
        }
    )
    assert response.status_code == 201
    assert "order_id" in response.json()
```

## Deployment Improvements

### 1. Docker Compose for Development

```yaml
# docker-compose.dev.yml
version: '3.8'

services:
  api:
    build: .
    ports:
      - "8000:8000"
    environment:
      - MONGODB_URL=mongodb://mongo:27017/mesaqa
      - REDIS_URL=redis://redis:6379
    depends_on:
      - mongo
      - redis
    volumes:
      - .:/app
  
  mongo:
    image: mongo:7
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db
  
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
  
  celery:
    build: .
    command: celery -A core.celery_app worker --loglevel=info
    depends_on:
      - redis
      - mongo

volumes:
  mongo_data:
```

## Next Steps

1. Implement WebSocket for real-time order tracking
2. Add Redis caching for menu and categories
3. Set up Celery for background tasks
4. Add comprehensive logging
5. Implement rate limiting
6. Add health check endpoints
7. Set up monitoring with Prometheus
8. Add more comprehensive tests
9. Document all APIs with OpenAPI
10. Set up CI/CD pipeline
