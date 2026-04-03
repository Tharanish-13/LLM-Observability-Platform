from motor.motor_asyncio import AsyncIOMotorClient
import redis.asyncio as redis
from app.core.config import settings

# MongoDB connection
class MongoManager:
    client: AsyncIOMotorClient = None
    db = None

db_manager = MongoManager()

async def connect_to_mongo():
    if settings.MONGODB_URL:
        db_manager.client = AsyncIOMotorClient(settings.MONGODB_URL)
        db_manager.db = db_manager.client.get_default_database("llm_monitoring")

async def close_mongo_connection():
    if db_manager.client:
        db_manager.client.close()

# Redis connection
redis_client = None

async def connect_to_redis():
    global redis_client
    if settings.REDIS_URL:
        redis_client = redis.from_url(settings.REDIS_URL, encoding="utf-8", decode_responses=True)

async def close_redis_connection():
    global redis_client
    if redis_client:
        await redis_client.close()
