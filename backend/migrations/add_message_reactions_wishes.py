"""Add message reactions and wishes tables

Revision ID: add_message_reactions_wishes
Revises: add_party_features
Create Date: 2026-06-21
"""

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql
import uuid

# revision identifiers
revision = 'add_message_reactions_wishes'
down_revision = 'add_party_features'
branch_labels = None
depends_on = None


def upgrade():
    # Create message_reactions table
    op.create_table(
        'message_reactions',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, default=uuid.uuid4),
        sa.Column('message_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('messages.id'), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('users.id'), nullable=False),
        sa.Column('emoji', sa.String(10), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False, server_default=sa.func.now()),
    )
    
    # Create indexes
    op.create_index('idx_message_reactions_message_id', 'message_reactions', ['message_id'])
    op.create_index('idx_message_reactions_user_id', 'message_reactions', ['user_id'])
    
    # Create wishes table
    op.create_table(
        'wishes',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, default=uuid.uuid4),
        sa.Column('call_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('calls.id'), nullable=False),
        sa.Column('sender_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('users.id'), nullable=False),
        sa.Column('message', sa.Text(), nullable=False),
        sa.Column('emoji', sa.String(10), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False, server_default=sa.func.now()),
    )
    
    # Create indexes
    op.create_index('idx_wishes_call_id', 'wishes', ['call_id'])
    op.create_index('idx_wishes_sender_id', 'wishes', ['sender_id'])


def downgrade():
    # Drop indexes and tables
    op.drop_index('idx_wishes_sender_id')
    op.drop_index('idx_wishes_call_id')
    op.drop_table('wishes')
    
    op.drop_index('idx_message_reactions_user_id')
    op.drop_index('idx_message_reactions_message_id')
    op.drop_table('message_reactions')
