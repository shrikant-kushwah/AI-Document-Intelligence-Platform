from fastapi import Request, FastAPI, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
import logging

logger = logging.getLogger("aidip")

class APIException(Exception):
    def __init__(self, status_code: int, detail: str):
        self.status_code = status_code
        self.detail = detail
        super().__init__(detail)

class AuthenticationException(APIException):
    def __init__(self, detail: str = "Authentication failed"):
        super().__init__(status.HTTP_401_UNAUTHORIZED, detail)

class AuthorizationException(APIException):
    def __init__(self, detail: str = "Not authorized to access this resource"):
        super().__init__(status.HTTP_403_FORBIDDEN, detail)

class NotFoundException(APIException):
    def __init__(self, detail: str = "Requested resource not found"):
        super().__init__(status.HTTP_404_NOT_FOUND, detail)

class ValidationException(APIException):
    def __init__(self, detail: str = "Invalid input data"):
        super().__init__(status.HTTP_400_BAD_REQUEST, detail)

def setup_exception_handlers(app: FastAPI):
    @app.exception_handler(APIException)
    async def api_exception_handler(request: Request, exc: APIException):
        logger.error(f"API Error at {request.url.path}: {exc.detail}")
        return JSONResponse(
            status_code=exc.status_code,
            content={"success": False, "detail": exc.detail}
        )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(request: Request, exc: RequestValidationError):
        logger.error(f"Validation Error at {request.url.path}: {exc.errors()}")
        errors_detail = exc.errors()
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={
                "success": False, 
                "detail": "Input validation failed", 
                "errors": errors_detail
            }
        )

    @app.exception_handler(Exception)
    async def global_exception_handler(request: Request, exc: Exception):
        logger.critical(f"Unhandled system error at {request.url.path}: {str(exc)}", exc_info=True)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"success": False, "detail": "An internal server error occurred."}
        )
