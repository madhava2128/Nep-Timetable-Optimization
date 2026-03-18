from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routers import health, scheduler

app = FastAPI(title="NEP 2020 Timetable API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, tags=["Health"])
app.include_router(scheduler.router, prefix="/schedule", tags=["Schedule"])

@app.get("/")
def root():
    return {"message": "Welcome to the NEP 2020 Timetable Generation API"}
