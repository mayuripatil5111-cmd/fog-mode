
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel

from database import engine, Base, get_db
from models import Journey as JourneyModel
from prediction import check_connection, simulate_fog_delay
from rake import calculate_rake_delay


# Create database tables
Base.metadata.create_all(bind=engine)


app = FastAPI()


# Allow React frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Journey input format
class Journey(BaseModel):
    from_station: str
    to_station: str
    train1: str
    train2: str
    junction: str
    date: str
    buffer: int


# Delay prediction input format
class DelayRequest(BaseModel):
    buffer: int
    delay: int


# Rake analysis input format
class RakeRequest(BaseModel):
    incoming_arrival: str
    scheduled_departure: str
    turnaround: int


# Complete risk analysis input format
class JourneyRiskRequest(BaseModel):
    buffer: int
    incoming_arrival: str
    scheduled_departure: str
    turnaround: int
    fog_level: str


# Fog simulation input format
class FogRequest(BaseModel):
    fog_level: str


@app.get("/")
def home():
    return {"message": "Fog Mode Backend is Running"}


@app.get("/health")
def health():
    return {"status": "OK"}


# Save journey in database
@app.post("/journeys")
def create_journey(data: Journey, db: Session = Depends(get_db)):

    new_journey = JourneyModel(
        from_station=data.from_station,
        to_station=data.to_station,
        train1=data.train1,
        train2=data.train2,
        junction=data.junction,
        date=data.date,
        buffer=data.buffer
    )

    db.add(new_journey)
    db.commit()
    db.refresh(new_journey)

    return {
        "message": "Journey saved successfully!",
        "journey": {
            "id": new_journey.id,
            "from_station": new_journey.from_station,
            "to_station": new_journey.to_station,
            "train1": new_journey.train1,
            "train2": new_journey.train2,
            "junction": new_journey.junction,
            "date": new_journey.date,
            "buffer": new_journey.buffer
        }
    }


# Get all saved journeys
@app.get("/journeys")
def get_journeys(db: Session = Depends(get_db)):

    journeys = db.query(JourneyModel).all()

    return journeys


# Basic connection risk API
@app.post("/predict-risk")
def predict_risk(data: DelayRequest):

    result = check_connection(
        data.buffer,
        data.delay
    )

    return result


# Rake turnaround analysis API
@app.post("/rake-analysis")
def rake_analysis(data: RakeRequest):

    result = calculate_rake_delay(
        data.incoming_arrival,
        data.scheduled_departure,
        data.turnaround
    )

    return result


# Complete risk analysis API
@app.post("/complete-risk-analysis")
def complete_risk_analysis(data: JourneyRiskRequest):

    # Calculate rake delay
    rake_result = calculate_rake_delay(
        data.incoming_arrival,
        data.scheduled_departure,
        data.turnaround
    )

    # Calculate simulated fog delay
    fog_delay = simulate_fog_delay(data.fog_level)

    # Use the larger delay to avoid double-counting
    total_delay = max(
        rake_result["outgoing_delay"],
        fog_delay
    )

    # Calculate passenger connection risk
    risk_result = check_connection(
        data.buffer,
        total_delay
    )

    return {
        "rake_analysis": rake_result,

        "fog_analysis": {
            "fog_level": data.fog_level.lower().strip(),
            "simulated_delay": fog_delay
        },

        "connection_risk": risk_result
    }


# Fog delay simulation API
@app.post("/simulate-fog")
def simulate_fog(data: FogRequest):

    delay = simulate_fog_delay(data.fog_level)

    return {
        "fog_level": data.fog_level.lower().strip(),
        "simulated_delay": delay,
        "message": "Fog delay is simulated for demonstration."
    }
