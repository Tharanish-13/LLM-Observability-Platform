from passlib.context import CryptContext
from app.core.database import db_manager

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

async def get_user_by_email(email: str):
    if db_manager.db is not None:
        return await db_manager.db["users"].find_one({"email": email})
    return None

async def create_user_record(user_data: dict):
    if db_manager.db is not None:
        result = await db_manager.db["users"].insert_one(user_data)
        return str(result.inserted_id)
    return None
