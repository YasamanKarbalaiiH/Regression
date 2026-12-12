# GPU Kernel Performance Prediction

A Machine Learning project for predicting GPU kernel execution time using regression algorithms and real-world performance data.

## Overview

This project focuses on predicting the execution time of SGEMM (Single-precision General Matrix Multiplication) GPU kernels based on their configuration parameters.

It uses the **SGEMM GPU Kernel Performance** dataset from the UCI Machine Learning Repository. The dataset contains real performance measurements collected from different GPU kernel configurations.

The main objective is to compare multiple regression algorithms and identify which model provides the most accurate execution-time predictions.

## Dataset

**Dataset:** SGEMM GPU Kernel Performance  
**Source:** [UCI Machine Learning Repository](https://archive.ics.uci.edu/dataset/440/sgemm+gpu+kernel+performance)

| Property | Description |
|---|---|
| Total samples | 241,600 |
| Input features | 14 |
| Original columns | 18 |
| Target variable | Runtime_mean |
| Operation | SGEMM |
| Matrix dimensions | 2048 × 2048 |

The dataset contains 14 GPU kernel configuration parameters and four measured execution times (`Run1`, `Run2`, `Run3`, and `Run4`).

The target variable, `Runtime_mean`, is calculated as the average of these four execution-time measurements.

## Regression Models

Eight regression algorithms are implemented and evaluated.

### Linear Models
- Linear Regression
- Ridge Regression
- Lasso Regression
- Linear Support Vector Regression (Linear SVR)

### Nonlinear Models
- Decision Tree Regressor
- Random Forest Regressor
- Gradient Boosting Regressor
- K-Nearest Neighbors Regressor (KNN)

## Model Evaluation

The models are evaluated using the following metrics:

- **MAE (Mean Absolute Error):** Measures the average absolute difference between actual and predicted execution times.
- **RMSE (Root Mean Squared Error):** Measures prediction error while penalizing larger errors more heavily.
- **R² Score:** Measures how well the model explains the variation in execution times.

The project uses two evaluation approaches:

1. **Random Train-Test Split:** Evaluates model performance on randomly selected test samples.
2. **Group-Based Split:** Evaluates generalization to GPU configurations that were not included in the training set.

The second approach helps investigate the effect of repeated configurations and provides a more challenging evaluation.

## Technologies

- Python
- Pandas
- NumPy
- Scikit-learn
- Joblib
- FastAPI
- Next.js
- React
- TypeScript
- Tailwind CSS

## Project Structure

```text
GPU-Regression/
│
├── backend/
│   ├── main.py
│   ├── api.py
│   ├── sgemm_product.csv
│   └── ...
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
cd YOUR_REPOSITORY
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create and activate a virtual environment:

```bash
python -m venv venv
```

On Windows:

```bash
venv\Scripts\activate
```

Install the required Python packages:

```bash
pip install pandas numpy scikit-learn joblib fastapi uvicorn
```

Start the FastAPI server:

```bash
uvicorn api:app --reload
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the application in your browser at:

```text
http://localhost:3000
```

## Project Objectives

- Analyze real-world GPU kernel performance data.
- Predict execution time using 14 configuration parameters.
- Implement and compare eight regression algorithms.
- Evaluate model accuracy using multiple regression metrics.
- Investigate model generalization to unseen configurations.
- Provide an interactive interface for exploring results and making predictions.

## Limitations

- The dataset represents a specific experimental environment and GPU hardware.
- All observations concern SGEMM operations with matrix dimensions of 2048 × 2048.
- Predictions are based on the configurations and performance patterns represented in the dataset.
- The model estimates execution time; it does not directly execute or benchmark GPU kernels.

Therefore, the predictions should not be interpreted as guaranteed execution times on different GPUs or hardware environments.

## References

1. [UCI Machine Learning Repository – SGEMM GPU Kernel Performance](https://archive.ics.uci.edu/dataset/440/sgemm+gpu+kernel+performance)
2. [Scikit-learn Documentation](https://scikit-learn.org/stable/)
3. [FastAPI Documentation](https://fastapi.tiangolo.com/)
4. [Next.js Documentation](https://nextjs.org/docs)

---

**GPU Kernel Performance Prediction**  
A machine learning project for analyzing and predicting GPU kernel execution time.
