
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import engine, Base, get_db
from models import Journey as JourneyModel

from pydantic import BaseModel

from prediction import check_connection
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
class RakeRequest(BaseModel):
    incoming_arrival: str
    scheduled_departure: str
    turnaround: int
class JourneyRiskRequest(BaseModel):
    buffer: int
    incoming_arrival: str
    scheduled_departure: str
    turnaround: int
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

@app.post("/predict-risk")
def predict_risk(data: DelayRequest):

    result = check_connection(
        data.buffer,
        data.delay
    )

    return result
@app.post("/rake-analysis")
def rake_analysis(data: RakeRequest):

    result = calculate_rake_delay(
        data.incoming_arrival,
        data.scheduled_departure,
        data.turnaround
    )

    return result    
@app.post("/complete-risk-analysis")
def complete_risk_analysis(data: JourneyRiskRequest):

    # Step 1: Calculate rake delay
    rake_result = calculate_rake_delay(
        data.incoming_arrival,
        data.scheduled_departure,
        data.turnaround
    )

    # Step 2: Calculate passenger connection risk
    risk_result = check_connection(
        data.buffer,
        rake_result["outgoing_delay"]
    )

    # Step 3: Return both results
    return {
        "rake_analysis": rake_result,
        "connection_risk": risk_result
    }    