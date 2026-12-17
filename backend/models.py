
from sqlalchemy import Column, Integer, String
from database import Base


class Journey(Base):
    __tablename__ = "journeys"

    id = Column(Integer, primary_key=True, index=True)
    from_station = Column(String)
    to_station = Column(String)
    train1 = Column(String)
    train2 = Column(String)
    junction = Column(String)
    date = Column(String)
    buffer = Column(Integer)
