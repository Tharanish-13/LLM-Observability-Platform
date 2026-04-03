from fastapi import APIRouter, HTTPException
from typing import Dict, Any
from pydantic import BaseModel
from app.core.database import db_manager

router = APIRouter()

class APIKeys(BaseModel):
    openai_key: str = ""
    hf_key: str = ""

@router.get("/keys")
async def get_keys():
    # Only return placeholder markers for security, unless empty
    if db_manager.db is None: 
        return {"openai_key": "", "hf_key": ""}
    try:
        doc = await db_manager.db["system_settings"].find_one({"type": "api_keys"})
        if not doc:
            return {"openai_key": "", "hf_key": ""}
        
        okey = doc.get("openai_key", "")
        hkey = doc.get("hf_key", "")
        
        # We mask them so they aren't fully exposed in network payloads
        return {
            "openai_key": f"{okey[:6]}...{okey[-4:]}" if len(okey) > 10 else okey,
            "hf_key": f"{hkey[:6]}...{hkey[-4:]}" if len(hkey) > 10 else hkey
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/keys")
async def save_keys(keys: APIKeys):
    if db_manager.db is None: 
        raise HTTPException(status_code=503, detail="Database Not Connected")
    try:
        # If frontend sends a masked string, it means user didn't change it, so don't overwrite
        update_data = {}
        if not keys.openai_key.endswith("..."):
             update_data["openai_key"] = keys.openai_key
        if not keys.hf_key.endswith("..."):
             update_data["hf_key"] = keys.hf_key
             
        if update_data:
            await db_manager.db["system_settings"].update_one(
                {"type": "api_keys"},
                {"$set": update_data},
                upsert=True
            )
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
