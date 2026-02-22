from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.high_school import highSchoolRouter
from routes.university import universityRouter
from routes.weather import weatherRouter
from routes.program import programRouter
from routes.application import applicationRouter


app = FastAPI()

origins = [
    # Dev
    "http://localhost:8080", # Local backend testing
    "http://localhost:5173", # Local frontend testing
    # Prod
    "https://frontend-dot-model-genius-424521-f3.uc.r.appspot.com",
]

app.add_middleware(
    CORSMiddleware,
    #allow_origins=origins,
    allow_origin_regex=r"https://frontend-dot-model-genius-424521-f3\.uc\.r\.appspot\.com\S*",
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allow_headers=["Content-Type", "Authorization"],
)

# Register routers
prefix = "/api/v1"
app.include_router(highSchoolRouter, prefix=prefix)
app.include_router(universityRouter, prefix=prefix)
app.include_router(weatherRouter, prefix=prefix)
app.include_router(programRouter, prefix=prefix)
app.include_router(applicationRouter, prefix=prefix)


@app.get("/")
async def read_root():
    return {"message": "Hello from FastAPI!"}
