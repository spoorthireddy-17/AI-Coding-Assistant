from pydantic import BaseModel


class RegisterSchema(BaseModel):
    username: str
    email: str
    password: str


class LoginSchema(BaseModel):
    email: str
    password: str

class ConversationSchema(BaseModel):
    title: str
    
class MessageSchema(BaseModel):
    conversation_id: int
    prompt: str
    
class Question(BaseModel):

    conversation_id: int

    prompt: str