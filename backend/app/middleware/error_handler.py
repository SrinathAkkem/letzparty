import logging
import json
from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
import traceback

logger = logging.getLogger(__name__)

class ErrorHandlerMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        try:
            response = await call_next(request)
            return response
        except Exception as exc:
            logger.error(
                f"Request error: {request.url.path}",
                exc_info=True,
                extra={"error": str(exc), "traceback": traceback.format_exc()},
            )
            return JSONResponse(
                status_code=500,
                content={"detail": "Internal server error", "error_type": type(exc).__name__},
            )

def error_handler(app):
    return ErrorHandlerMiddleware(app)
