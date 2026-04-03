from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from app.models.user import UserCreate, UserResponse, Token
from app.services.auth import get_user_by_email, create_user_record, verify_password, get_password_hash
from app.core.auth import create_access_token

router = APIRouter()

class UserLogin(BaseModel):
    email: str
    password: str

@router.post("/register", response_model=Token)
async def register(user: UserCreate):
    existing_user = await get_user_by_email(user.email)
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = get_password_hash(user.password)
    user_data = {
        "username": user.username,
        "email": user.email,
        "hashed_password": hashed_password
    }
    
    user_id = await create_user_record(user_data)
    if not user_id:
        raise HTTPException(status_code=500, detail="Database connection error")
        
    access_token = create_access_token(data={"sub": user_id, "username": user.username})
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/login", response_model=Token)
async def login(user: UserLogin):
    db_user = await get_user_by_email(user.email)
    if not db_user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
        
    if not verify_password(user.password, db_user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
        
    access_token = create_access_token(data={"sub": str(db_user["_id"]), "username": db_user["username"]})
    return {"access_token": access_token, "token_type": "bearer"}

from app.core.auth import get_current_user
from bson.objectid import ObjectId
from app.core.database import db_manager

@router.get("/me", response_model=UserResponse)
async def read_users_me(current_user: str = Depends(get_current_user)):
    user = await db_manager.db["users"].find_one({"_id": ObjectId(current_user)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserResponse(id=str(user["_id"]), username=user["username"], email=user["email"])
