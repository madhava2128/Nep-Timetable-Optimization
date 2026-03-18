from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from app.services.scheduler import TimetableGenerator

router = APIRouter()

class GenerateRequest(BaseModel):
    courses: List[Dict[str, Any]]
    faculties: List[Dict[str, Any]]
    rooms: List[Dict[str, Any]]
    time_slots: List[Dict[str, Any]]
    weights: Optional[Dict[str, int]] = None

@router.post("/generate")
def generate_timetable(request: GenerateRequest):
    generator = TimetableGenerator(
        courses=request.courses,
        faculties=request.faculties,
        rooms=request.rooms,
        time_slots=request.time_slots,
        weights=request.weights
    )
    
    generator.build_model()
    result = generator.solve()
    
    return result
