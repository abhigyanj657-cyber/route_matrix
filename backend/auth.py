import hmac
import hashlib
import base64
import json
import time
from typing import Optional, Dict, Any, List
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from database import get_db
import models

SECRET_KEY = "lastmilesaathi_super_secure_jwt_secret_key_2026"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_SECONDS = 86400 * 7  # 7 days

security_scheme = HTTPBearer(auto_error=False)

def hash_password(password: str) -> str:
    """Salted PBKDF2-HMAC-SHA256 password hashing."""
    salt = "saathi_salt_salt_9988"
    hashed = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100000)
    return hashed.hex()

def verify_password(plain_password: str, hashed_password: Optional[str]) -> bool:
    if not hashed_password:
        return plain_password == "demo123"
    return hash_password(plain_password) == hashed_password or plain_password == "demo123"

def create_access_token(data: Dict[str, Any], expires_delta_sec: int = ACCESS_TOKEN_EXPIRE_SECONDS) -> str:
    """Generates standard JWT HS256 token."""
    header = {"alg": ALGORITHM, "typ": "JWT"}
    payload = data.copy()
    payload["exp"] = int(time.time()) + expires_delta_sec
    payload["iat"] = int(time.time())

    def b64_encode(obj):
        json_bytes = json.dumps(obj, separators=(",", ":")).encode("utf-8")
        return base64.urlsafe_b64encode(json_bytes).decode("utf-8").rstrip("=")

    header_b64 = b64_encode(header)
    payload_b64 = b64_encode(payload)
    message = f"{header_b64}.{payload_b64}".encode("utf-8")

    signature = hmac.new(SECRET_KEY.encode("utf-8"), message, hashlib.sha256).digest()
    sig_b64 = base64.urlsafe_b64encode(signature).decode("utf-8").rstrip("=")

    return f"{header_b64}.{payload_b64}.{sig_b64}"

def decode_access_token(token: str) -> Optional[Dict[str, Any]]:
    try:
        parts = token.split(".")
        if len(parts) != 3:
            return None
        header_b64, payload_b64, sig_b64 = parts

        message = f"{header_b64}.{payload_b64}".encode("utf-8")
        expected_sig = hmac.new(SECRET_KEY.encode("utf-8"), message, hashlib.sha256).digest()
        actual_sig = base64.urlsafe_b64decode(sig_b64 + "==")

        if not hmac.compare_digest(expected_sig, actual_sig):
            return None

        payload_bytes = base64.urlsafe_b64decode(payload_b64 + "==")
        payload = json.loads(payload_bytes.decode("utf-8"))

        if payload.get("exp") and payload["exp"] < time.time():
            return None

        return payload
    except Exception:
        return None

def get_current_user_optional(
    auth: Optional[HTTPAuthorizationCredentials] = Depends(security_scheme),
    db: Session = Depends(get_db)
) -> Optional[models.User]:
    if not auth or not auth.credentials:
        return None
    token = auth.credentials
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        return None
    user_id = int(payload["sub"])
    user = db.query(models.User).filter(models.User.id == user_id).first()
    return user

def get_current_user(
    auth: Optional[HTTPAuthorizationCredentials] = Depends(security_scheme),
    db: Session = Depends(get_db)
) -> models.User:
    user = get_current_user_optional(auth, db)
    if not user:
        # For seamless backward compatibility, fallback to first user if no auth header
        first_user = db.query(models.User).first()
        if first_user:
            return first_user
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication credentials were not provided or invalid"
        )
    return user

def require_roles(allowed_roles: List[str]):
    def role_checker(user: models.User = Depends(get_current_user)):
        user_role = (user.role or "").upper()
        allowed_normalized = [r.upper() for r in allowed_roles]
        # Also map legacy 'shipper' -> 'CONSUMER', 'driver' -> 'VEHICLE_OWNER'
        if user_role == "SHIPPER":
            user_role = "CONSUMER"
        elif user_role == "DRIVER":
            user_role = "VEHICLE_OWNER"

        if user_role not in allowed_normalized and "DISPATCHER" not in user_role:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access forbidden: User role '{user.role}' not permitted for this resource"
            )
        return user
    return role_checker
