from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from main import  (
    get_prediction_form_data,train_prediction_model,predict_runtime,
    get_leakage_check_data,train_and_evaluate_grouped_models,train_and_evaluate_models, 
    get_overview,get_regression_setup_data, get_dataset_info, 
    get_eda_data,get_correlation_data,get_preprocessing_data
)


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


@app.get("/api/eda")
def eda():
    try:
        return get_eda_data()
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

@app.get("/api/eda/correlation")
def correlation():
    try:
        return get_correlation_data()
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
@app.get("/api/preprocessing")
def preprocessing():
    try:
        return get_preprocessing_data()
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
@app.get("/api/models/setup")
def regression_setup():
    try:
        return get_regression_setup_data()
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

@app.get("/api/models/train")
def train_models():
    try:
        return train_and_evaluate_models()
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
@app.get("/api/models/leakage-check")
def leakage_check():
    try:
        return get_leakage_check_data()
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


@app.get("/api/models/grouped-evaluation")
def grouped_evaluation():
    try:
        return train_and_evaluate_grouped_models()
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

@app.get("/api/prediction/setup")
def prediction_setup():
    try:
        return get_prediction_form_data()
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


@app.post("/api/prediction/train")
def prediction_train(model_name: str):
    try:
        return train_prediction_model(model_name)
    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


@app.post("/api/prediction/predict")
def prediction_predict(request_data: dict):
    try:
        model_name = request_data.get("model_name")
        input_data = request_data.get("input_features")

        return predict_runtime(input_data, model_name)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
