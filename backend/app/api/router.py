from fastapi import APIRouter

from app.api.routes import connections, health

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(health.router)
api_router.include_router(connections.router)
