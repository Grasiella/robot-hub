"""create robots table

Revision ID: 28726308d86e
Revises: 
Create Date: 2026-05-22 12:35:32.207273

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = '28726308d86e'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table('robot',
    sa.Column('id', sa.String(), nullable=False),
    sa.Column('name', sa.String(), nullable=False),
    sa.Column('color', sa.String(), nullable=False),
    sa.Column('ip', sa.String(), nullable=False),
    sa.Column('cmd_vel_topic', sa.String(), nullable=False),
    sa.Column('ssh_user', sa.String(), nullable=True),
    sa.Column('ssh_service', sa.String(), nullable=True),
    sa.PrimaryKeyConstraint('id')
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_table('robot')
