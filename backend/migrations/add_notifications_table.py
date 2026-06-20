"""
Alembic migration: Add notifications table

This migration adds the notifications table to support user notifications
for various events like party invites, live parties, new followers, etc.
"""

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import UUID, JSON

# Revision identifiers
revision = 'add_notifications_table'
down_revision = 'add_message_reactions_wishes'  # Previous migration
branch_labels = None
depends_on = None

def upgrade():
    # Create notification type enum
    notification_type = sa.Enum(
        'party_invite',
        'party_live',
        'party_starting',
        'new_follower',
        'party_link_viewed',
        'party_joined',
        'wish_received',
        'message_received',
        name='notificationtype'
    )
    notification_type.create(op.get_bind(), checkfirst=True)
    
    # Create notifications table
    op.create_table(
        'notifications',
        sa.Column('id', UUID(as_uuid=True), primary_key=True),
        sa.Column('recipient_id', UUID(as_uuid=True), sa.ForeignKey('users.id'), nullable=False),
        sa.Column('sender_id', UUID(as_uuid=True), sa.ForeignKey('users.id'), nullable=True),
        sa.Column('type', notification_type, nullable=False),
        sa.Column('title', sa.String(255), nullable=False),
        sa.Column('description', sa.Text, nullable=True),
        sa.Column('call_id', UUID(as_uuid=True), sa.ForeignKey('calls.id'), nullable=True),
        sa.Column('data', JSON, nullable=True),
        sa.Column('is_read', sa.Boolean, default=False, nullable=False),
        sa.Column('is_priority', sa.Boolean, default=False, nullable=False),
        sa.Column('created_at', sa.DateTime, nullable=False),
        sa.Column('read_at', sa.DateTime, nullable=True),
    )
    
    # Create indexes for better query performance
    op.create_index(
        'idx_notifications_recipient_id',
        'notifications',
        ['recipient_id']
    )
    op.create_index(
        'idx_notifications_sender_id',
        'notifications',
        ['sender_id']
    )
    op.create_index(
        'idx_notifications_is_read',
        'notifications',
        ['is_read']
    )
    op.create_index(
        'idx_notifications_created_at',
        'notifications',
        ['created_at']
    )
    op.create_index(
        'idx_notifications_recipient_unread',
        'notifications',
        ['recipient_id', 'is_read']
    )

def downgrade():
    # Drop indexes
    op.drop_index('idx_notifications_recipient_unread', 'notifications')
    op.drop_index('idx_notifications_created_at', 'notifications')
    op.drop_index('idx_notifications_is_read', 'notifications')
    op.drop_index('idx_notifications_sender_id', 'notifications')
    op.drop_index('idx_notifications_recipient_id', 'notifications')
    
    # Drop table
    op.drop_table('notifications')
    
    # Drop enum
    sa.Enum(name='notificationtype').drop(op.get_bind(), checkfirst=True)
