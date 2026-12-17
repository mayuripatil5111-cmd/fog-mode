
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Journey(BaseModel):
    from_station: str
    to_station: str
    train1: str
    train2: str
    junction: str
    date: str
    buffer: int

@app.get("/")
def home():
    return {"message": "Welcome to Fog Mode Backend!"}

@app.get("/health")
def health():
    return {"status": "Backend is running"}

@app.post("/journeys")
def add_journey(journey: Journey):
    return {
        "message": "Journey added successfully!",
        "journey": journey
    }
