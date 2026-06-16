from fastapi import FastAPI
from pydantic import BaseModel
from transformers import AutoTokenizer, AutoModelForCausalLM
from fastapi.middleware.cors import CORSMiddleware
import torch
 
from database import SessionLocal
from models import User
from models import Conversation
from models import Message

from schemas import RegisterSchema
from schemas import LoginSchema
from schemas import ConversationSchema
from schemas import MessageSchema

from auth import hash_password
from auth import verify_password
from auth import create_token

from fastapi import Depends
from fastapi import Header
from auth import verify_token
 
app = FastAPI()
db = SessionLocal()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
model_path = "./tinyllama-coding-model"
 
print("Loading model...")
 
tokenizer = AutoTokenizer.from_pretrained(model_path)
model = AutoModelForCausalLM.from_pretrained(model_path)
 
class Question(BaseModel):

    conversation_id: int

    prompt: str

# JWT Helper Function
def get_current_user(
    authorization: str = Header(None)
):

    if not authorization:
        return None

    token = authorization.replace(
        "Bearer ",
        ""
    )

    payload = verify_token(token)

    return payload
    
#register API
@app.post("/register")
def register(user: RegisterSchema):

    existing_user = db.query(User).filter(
        User.email == user.email
    ).first()

    if existing_user:
        return {
            "message": "Email already exists"
        }

    new_user = User(
        username=user.username,
        email=user.email,
        password=hash_password(
            user.password
        ),
        role="student"
    )

    db.add(new_user)

    db.commit()

    return {
        "message": "Registration successful"
    }
    
#login API
@app.post("/login")
def login(data: LoginSchema):

    user = db.query(User).filter(
        User.email == data.email
    ).first()

    if not user:
        return {
            "message": "User not found"
        }

    if not verify_password(
        data.password,
        user.password
    ):
        return {
            "message": "Wrong password"
        }

    token = create_token(
        {
            "id": user.id,
            "email": user.email,
            "role": user.role
        }
    )

    return {
        "token": token,
        "username": user.username,
        "role": user.role
    }
    
@app.get("/admin")
def admin_dashboard(
    user=Depends(get_current_user)
):

    if not user:
        return {
            "message": "Login Required"
        }

    if user["role"] != "admin":
        return {
            "message": "Access Denied"
        }

    return {
        "message": "Welcome Admin"
    }
    
#conersation API
@app.post("/conversation")
def create_conversation(
    data: ConversationSchema,
    user=Depends(get_current_user)
):

    new_conv = Conversation(

        user_id=user["id"],

        title=data.title

    )

    db.add(new_conv)

    db.commit()

    db.refresh(new_conv)

    return {
        "id": new_conv.id,
        "title": new_conv.title
    }

@app.get("/conversations")
def get_conversations(
    user=Depends(get_current_user)
):

    if not user:
        return []

    conversations = db.query(
        Conversation
    ).filter(
        Conversation.user_id == user["id"]
    ).all()

    return conversations

@app.get("/messages/{conversation_id}")
def get_messages(
    conversation_id: int,
    user=Depends(get_current_user)
):

    messages = db.query(
        Message
    ).filter(
        Message.conversation_id
        == conversation_id
    ).all()

    return messages      

@app.delete("/conversation/{id}")
def delete_conversation(
    id: int,
    user=Depends(get_current_user)
):

    db.query(Message).filter(
        Message.conversation_id == id
    ).delete()

    db.query(Conversation).filter(
        Conversation.id == id
    ).delete()

    db.commit()

    return {
        "message": "Conversation Deleted"
    }

@app.get("/search")
def search_chat(
    query: str,
    user=Depends(get_current_user)
):

    results = db.query(
        Message
    ).filter(
        Message.message.ilike(
            f"%{query}%"
        )
    ).all()

    return results

@app.post("/ask")
def ask_ai(
    data: Question,
    user=Depends(get_current_user)
):

    user_message = Message(

        conversation_id=
        data.conversation_id,

        sender="user",

        message=data.prompt

    )

    db.add(user_message)

    db.commit()

    text = f"""
You are a professional coding assistant.
Give clear and correct coding answers.

Instruction: {data.prompt}

Answer:
"""

    inputs = tokenizer(
        text,
        return_tensors="pt"
    )

    with torch.no_grad():

        outputs = model.generate(
            **inputs,
            max_new_tokens=350,
            temperature=0.2,
            top_p=0.9,
            do_sample=True,
            repetition_penalty=1.15,
            no_repeat_ngram_size=3,
            pad_token_id=
            tokenizer.eos_token_id
        )

    result = tokenizer.decode(
        outputs[0],
        skip_special_tokens=True
    )

    answer = result.replace(
        text,
        ""
    ).strip()

    ai_message = Message(

        conversation_id=
        data.conversation_id,

        sender="ai",

        message=answer

    )

    db.add(ai_message)

    db.commit()

    return {
        "response": answer
    }