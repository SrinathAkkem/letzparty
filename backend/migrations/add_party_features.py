"""
Migration script to update database schema for party features

Run this after updating models.py
"""

from sqlalchemy import text
from app.core.database import engine
import asyncio

async def upgrade():
    """Add new columns to calls table"""
    async with engine.begin() as conn:
        # Add party-specific columns
        await conn.execute(text("""
            ALTER TABLE calls 
            ADD COLUMN IF NOT EXISTS host_name VARCHAR(255),
            ADD COLUMN IF NOT EXISTS party_type VARCHAR(50),
            ADD COLUMN IF NOT EXISTS occasion VARCHAR(255),
            ADD COLUMN IF NOT EXISTS cover_image_url VARCHAR(500),
            ADD COLUMN IF NOT EXISTS invite_code VARCHAR(20),
            ADD COLUMN IF NOT EXISTS invite_link VARCHAR(500),
            ADD COLUMN IF NOT EXISTS is_paid BOOLEAN DEFAULT FALSE,
            ADD COLUMN IF NOT EXISTS payment_amount FLOAT,
            ADD COLUMN IF NOT EXISTS min_guests INTEGER DEFAULT 2,
            ADD COLUMN IF NOT EXISTS max_guests INTEGER DEFAULT 25,
            ADD COLUMN IF NOT EXISTS scheduled_time VARCHAR(20)
        """))
        
        # Add unique index on invite_code
        await conn.execute(text("""
            CREATE UNIQUE INDEX IF NOT EXISTS idx_calls_invite_code ON calls(invite_code)
        """))
        
        # Add unique index on invite_link
        await conn.execute(text("""
            CREATE UNIQUE INDEX IF NOT EXISTS idx_calls_invite_link ON calls(invite_link)
        """))
        
        # Add participant status columns
        await conn.execute(text("""
            ALTER TABLE call_participants
            ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'invited',
            ADD COLUMN IF NOT EXISTS is_host BOOLEAN DEFAULT FALSE,
            ADD COLUMN IF NOT EXISTS video_enabled BOOLEAN DEFAULT TRUE,
            ADD COLUMN IF NOT EXISTS audio_enabled BOOLEAN DEFAULT TRUE,
            ADD COLUMN IF NOT EXISTS mic_enabled BOOLEAN DEFAULT TRUE
        """))
        
        print("Migration completed successfully!")

async def downgrade():
    """Remove party-specific columns (rollback)"""
    async with engine.begin() as conn:
        await conn.execute(text("""
            ALTER TABLE calls 
            DROP COLUMN IF EXISTS host_name,
            DROP COLUMN IF EXISTS party_type,
            DROP COLUMN IF EXISTS occasion,
            DROP COLUMN IF EXISTS cover_image_url,
            DROP COLUMN IF EXISTS invite_code,
            DROP COLUMN IF EXISTS invite_link,
            DROP COLUMN IF EXISTS is_paid,
            DROP COLUMN IF EXISTS payment_amount,
            DROP COLUMN IF EXISTS min_guests,
            DROP COLUMN IF EXISTS max_guests,
            DROP COLUMN IF EXISTS scheduled_time
        """))
        
        await conn.execute(text("""
            ALTER TABLE call_participants
            DROP COLUMN IF EXISTS status,
            DROP COLUMN IF EXISTS is_host,
            DROP COLUMN IF EXISTS video_enabled,
            DROP COLUMN IF EXISTS audio_enabled,
            DROP COLUMN IF EXISTS mic_enabled
        """))
        
        print("Rollback completed successfully!")

if __name__ == "__main__":
    import sys
    
    if len(sys.argv) > 1 and sys.argv[1] == "downgrade":
        asyncio.run(downgrade())
    else:
        asyncio.run(upgrade())
