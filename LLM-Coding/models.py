from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String
from database import Base
from sqlalchemy import DateTime
from datetime import datetime

class User(Base):

    __tablename__ = "users"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    username = Column(
        String,
        unique=True,
        nullable=False
    )

    email = Column(
        String,
        unique=True,
        nullable=False
    )

    password = Column(
        String,
        nullable=False
    )

    role = Column(
        String,
        default="student"
    )
    
class Conversation(Base):

    __tablename__ = "conversations"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(Integer)

    title = Column(String)

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )
    
class Message(Base):

    __tablename__ = "messages"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    conversation_id = Column(Integer)

    sender = Column(String)

    message = Column(String)

    timestamp = Column(
        DateTime,
        default=datetime.utcnow
    )