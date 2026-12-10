from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from main import get_overview, get_dataset_info


app = FastAPI(
    title="GPU Regression API",
    description="API for GPU Kernel Performance Prediction",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/")
def home():
    return {
        "message": "GPU Regression API is running"
    }


@app.get("/api/overview")
def overview():
    try:
        return get_overview()
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


@app.get("/api/dataset")
def dataset():
    try:
        return get_dataset_info()
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )