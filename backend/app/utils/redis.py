import aioredis
from app.core.config import settings

_redis = None

async def get_redis():
    global _redis
    if _redis is None:
        _redis = await aioredis.from_url(settings.REDIS_URL)
    return _redis

async def set_rate_limit(key: str, limit: int, window: int) -> bool:
    redis = await get_redis()
    current = await redis.incr(key)
    if current == 1:
        await redis.expire(key, window)
    return current <= limit
