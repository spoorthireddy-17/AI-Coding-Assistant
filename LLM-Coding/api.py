from fastapi import FastAPI
from pydantic import BaseModel
from transformers import AutoTokenizer, AutoModelForCausalLM
from fastapi.middleware.cors import CORSMiddleware
import torch
 
from database import SessionLocal
from models import User

from schemas import RegisterSchema
from schemas import LoginSchema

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
    
             
@app.post("/ask")
def ask_ai(data: Question):
    text = f"""
You are a professional coding assistant.
Give clear and correct coding answers.
 
Instruction: {data.prompt}
 
Answer:
"""
 
    inputs = tokenizer(text, return_tensors="pt")
 
    with torch.no_grad():
        outputs = model.generate(
    **inputs,
    max_new_tokens=350,
    temperature=0.2,
    top_p=0.9,
    do_sample=True,
    repetition_penalty=1.15,
    no_repeat_ngram_size=3,
    pad_token_id=tokenizer.eos_token_id
)
 
    result = tokenizer.decode(outputs[0], skip_special_tokens=True)
    answer = result.replace(text, "").strip()
 
    return {"response": answer}