import pytest
from unittest.mock import MagicMock
from fastapi import HTTPException
from app.services.auth import AuthService
from app.schemas.user import UserCreate, UserLogin, PasswordChange
from app.models.user import User

def test_password_hashing():
    pwd = "mysecretpassword"
    hashed = AuthService.hash_password(pwd)
    assert hashed != pwd
    assert AuthService.verify_password(pwd, hashed)
    assert not AuthService.verify_password("wrongpassword", hashed)

def test_token_creation_and_decoding(mock_db):
    auth_service = AuthService(mock_db)
    token_payload = {"sub": "user-id-123", "email": "test@example.com", "role": "user"}
    
    access_token = auth_service.create_access_token(token_payload)
    decoded = auth_service.decode_token(access_token)
    
    assert decoded["sub"] == "user-id-123"
    assert decoded["email"] == "test@example.com"
    assert decoded["role"] == "user"

def test_register_user_success(mock_db):
    auth_service = AuthService(mock_db)
    # Mock repository
    auth_service.user_repo = MagicMock()
    auth_service.user_repo.get_by_email.return_value = None
    
    # Mock create return
    mock_user = User(id="new-uuid", email="new@example.com", role="user")
    auth_service.user_repo.create.return_value = mock_user
    
    user_in = UserCreate(email="new@example.com", password="password123")
    result = auth_service.register_user(user_in)
    
    assert result.email == "new@example.com"
    auth_service.user_repo.create.assert_called_once()

def test_register_user_already_exists(mock_db):
    auth_service = AuthService(mock_db)
    auth_service.user_repo = MagicMock()
    auth_service.user_repo.get_by_email.return_value = User(id="1", email="exist@example.com")
    
    user_in = UserCreate(email="exist@example.com", password="password123")
    with pytest.raises(HTTPException) as exc_info:
        auth_service.register_user(user_in)
        
    assert exc_info.value.status_code == 400
    assert "already registered" in exc_info.value.detail

def test_authenticate_user_success(mock_db):
    auth_service = AuthService(mock_db)
    auth_service.user_repo = MagicMock()
    
    hashed_pwd = AuthService.hash_password("correctpassword")
    mock_user = User(id="user-123", email="user@example.com", hashed_password=hashed_pwd, is_active=True, role="user")
    auth_service.user_repo.get_by_email.return_value = mock_user
    
    login_data = UserLogin(email="user@example.com", password="correctpassword")
    tokens = auth_service.authenticate_user(login_data)
    
    assert tokens.access_token is not None
    assert tokens.refresh_token is not None
    assert tokens.role == "user"
