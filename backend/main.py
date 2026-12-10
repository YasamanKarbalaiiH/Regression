from pathlib import Path
import numpy as np
import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression, Ridge, Lasso
from sklearn.tree import DecisionTreeRegressor
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.neighbors import KNeighborsRegressor
from sklearn.svm import LinearSVR
import time
from sklearn.model_selection import GroupShuffleSplit
from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)

BASE_DIR = Path(__file__).resolve().parent
DATASET_PATH = BASE_DIR / "sgemm_product.csv"

INPUT_COLUMNS = [
    "MWG", "NWG", "KWG", "MDIMC", "NDIMC",
    "MDIMA", "NDIMB", "KWI", "VWM", "VWN",
    "STRM", "STRN", "SA", "SB"
]

RUN_COLUMNS = [
    "Run1 (ms)",
    "Run2 (ms)",
    "Run3 (ms)",
    "Run4 (ms)"
]

TARGET_COLUMN = "Runtime_mean"
MODEL_NAMES = [
    "Linear Regression",
    "Ridge Regression",
    "Lasso Regression",
    "Decision Tree",
    "Random Forest",
    "Gradient Boosting",
    "KNN Regression",
    "Linear SVR"
]

MODEL_PATHS = {
    model_name: BASE_DIR / f"{model_name.lower().replace(' ', '_')}_runtime_model.joblib"
    for model_name in MODEL_NAMES
}

_prediction_models = {}


def load_dataset():
    if not DATASET_PATH.exists():
        raise FileNotFoundError(
            f"Dataset file not found: {DATASET_PATH}"
        )

    data = pd.read_csv(DATASET_PATH)

    data[TARGET_COLUMN] = data[RUN_COLUMNS].mean(axis=1)

    return data


def get_overview():
    data = load_dataset()

    return {
        "project_title": "پیش‌بینی زمان اجرای محاسبات روی GPU",
        "project_description": (
            "در این پروژه با استفاده از الگوریتم‌های مختلف رگرسیون، "
            "زمان اجرای عملیات ضرب ماتریس‌ها روی پردازنده گرافیکی "
            "پیش‌بینی و عملکرد مدل‌ها ارزیابی می‌شود."
        ),
        "dataset_name": "SGEMM GPU Kernel Performance",
        "dataset_source": "UCI Machine Learning Repository",
        "total_samples": int(len(data)),
        "input_features": len(INPUT_COLUMNS),
        "original_output_columns": len(RUN_COLUMNS),
        "target_name": TARGET_COLUMN,
        "target_unit": "ms",
        "missing_values": int(data.isnull().sum().sum()),
        "matrix_size": "2048 × 2048",
        "regression_type": "Supervised Regression"
    }


def get_dataset_info():
    data = load_dataset()

    feature_details = [
    {
        "name": column,
        "description": description,
        "type": variable_type
    }
    for column, description, variable_type in [
        ("MWG", "اندازه بلوک کاری در بُعد M", "ترتیبی"),
        ("NWG", "اندازه بلوک کاری در بُعد N", "ترتیبی"),
        ("KWG", "اندازه بلوک کاری در بُعد K", "ترتیبی"),
        ("MDIMC", "اندازه محلی Workgroup در بُعد M برای ماتریس C", "ترتیبی"),
        ("NDIMC", "اندازه محلی Workgroup در بُعد N برای ماتریس C", "ترتیبی"),
        ("MDIMA", "تنظیم ابعاد محلی برای ماتریس A", "ترتیبی"),
        ("NDIMB", "تنظیم ابعاد محلی برای ماتریس B", "ترتیبی"),
        ("KWI", "ضریب بازکردن حلقه در Kernel", "ترتیبی"),
        ("VWM", "عرض برداری در بُعد M", "ترتیبی"),
        ("VWN", "عرض برداری در بُعد N", "ترتیبی"),
        ("STRM", "فعال‌سازی دسترسی Stride برای ماتریس M", "دودویی"),
        ("STRN", "فعال‌سازی دسترسی Stride برای ماتریس N", "دودویی"),
        ("SA", "فعال‌سازی ذخیره‌سازی دستی داده‌های ماتریس A", "دودویی"),
        ("SB", "فعال‌سازی ذخیره‌سازی دستی داده‌های ماتریس B", "دودویی")
    ]
]

    feature_statistics = []

    for column in INPUT_COLUMNS:
        feature_statistics.append({
            "name": column,
            "min": float(data[column].min()),
            "max": float(data[column].max()),
            "mean": round(float(data[column].mean()), 3),
            "unique_values": int(data[column].nunique())
        })

    target_statistics = {
        "min": round(float(data[TARGET_COLUMN].min()), 3),
        "max": round(float(data[TARGET_COLUMN].max()), 3),
        "mean": round(float(data[TARGET_COLUMN].mean()), 3),
        "median": round(float(data[TARGET_COLUMN].median()), 3),
        "std": round(float(data[TARGET_COLUMN].std()), 3)
    }

    run_statistics = []

    for column in RUN_COLUMNS:
        run_statistics.append({
            "name": column,
            "min": round(float(data[column].min()), 3),
            "max": round(float(data[column].max()), 3),
            "mean": round(float(data[column].mean()), 3)
        })

    return {
        "dataset_name": "SGEMM GPU Kernel Performance",
        "source": "UCI Machine Learning Repository",
       "description": "میانگین چهار اندازه‌گیری مستقل زمان اجرا",
        "total_samples": int(len(data)),
        "total_columns": 18,
        "input_feature_count": len(INPUT_COLUMNS),
        "original_output_count": len(RUN_COLUMNS),
        "missing_values": int(data.isnull().sum().sum()),
        "input_features": feature_details,
        "feature_statistics": feature_statistics,
        "run_columns": RUN_COLUMNS,
        "run_statistics": run_statistics,
        "target": {
            "name": TARGET_COLUMN,
            "description": "Average of four independent execution times",
            "unit": "milliseconds",
            "statistics": target_statistics
        }
    }


def get_eda_data():
    data = load_dataset()

    runtime = data[TARGET_COLUMN]

    runtime_bins = pd.cut(runtime, bins=20, include_lowest=True)
    runtime_counts = runtime_bins.value_counts(sort=False)

    runtime_distribution = []

    for interval, count in runtime_counts.items():
        runtime_distribution.append({
            "label": (
                f"{interval.left:.2f} - {interval.right:.2f}"
            ),
            "start": round(float(interval.left), 3),
            "end": round(float(interval.right), 3),
            "count": int(count)
        })

    feature_distributions = []

    for column in INPUT_COLUMNS:
        value_counts = data[column].value_counts().sort_index()

        values = []

        for value, count in value_counts.items():
            values.append({
                "value": float(value),
                "count": int(count)
            })

        feature_distributions.append({
            "name": column,
            "values": values
        })

    target_statistics = {
        "min": round(float(runtime.min()), 3),
        "max": round(float(runtime.max()), 3),
        "mean": round(float(runtime.mean()), 3),
        "median": round(float(runtime.median()), 3),
        "std": round(float(runtime.std()), 3),
        "skewness": round(float(runtime.skew()), 3)
    }

    return {
        "total_samples": int(len(data)),
        "feature_count": len(INPUT_COLUMNS),
        "missing_values": int(data.isnull().sum().sum()),
        "target_name": TARGET_COLUMN,
        "target_unit": "milliseconds",
        "target_statistics": target_statistics,
        "runtime_distribution": runtime_distribution,
        "feature_distributions": feature_distributions
    }

def get_correlation_data():
    data = load_dataset()

    columns = INPUT_COLUMNS + [TARGET_COLUMN]

    correlation = data[columns].corr(method="pearson")

    matrix = []

    for column in columns:
        matrix.append({
            "feature": column,
            "values": [
                round(float(correlation.loc[column, other]), 4)
                for other in columns
            ]
        })

    target_correlations = []

    for column in INPUT_COLUMNS:
        value = correlation.loc[column, TARGET_COLUMN]

        target_correlations.append({
            "feature": column,
            "correlation": round(float(value), 4)
        })

    target_correlations.sort(
        key=lambda item: abs(item["correlation"]),
        reverse=True
    )

    return {
        "columns": columns,
        "matrix": matrix,
        "target_correlations": target_correlations
    }


def get_preprocessing_data():
    data = load_dataset()

    numeric_columns = INPUT_COLUMNS + [TARGET_COLUMN]

    missing_by_column = []

    for column in data.columns:
        missing_count = int(data[column].isnull().sum())

        if missing_count > 0:
            missing_by_column.append({
                "column": column,
                "missing_count": missing_count
            })

    missing_total = int(data.isnull().sum().sum())
    duplicate_rows = int(data.duplicated().sum())

    outlier_summary = []
    rows_with_outliers = pd.Series(False, index=data.index)

    for column in numeric_columns:
        values = data[column].dropna()

        q1 = values.quantile(0.25)
        q3 = values.quantile(0.75)
        iqr = q3 - q1

        lower_bound = q1 - 1.5 * iqr
        upper_bound = q3 + 1.5 * iqr

        outlier_mask = (
            (data[column] < lower_bound) |
            (data[column] > upper_bound)
        )

        outlier_count = int(outlier_mask.sum())
        rows_with_outliers = rows_with_outliers | outlier_mask

        outlier_summary.append({
            "column": column,
            "outlier_count": outlier_count,
            "lower_bound": round(float(lower_bound), 4),
            "upper_bound": round(float(upper_bound), 4)
        })

    runtime = data[TARGET_COLUMN]

    target_skewness = float(runtime.skew())

    if (runtime >= 0).all():
        log_runtime = np.log1p(runtime)
        log_target_skewness = float(log_runtime.skew())
        log_transform_improves = (
            abs(log_target_skewness) < abs(target_skewness)
        )
    else:
        log_target_skewness = None
        log_transform_improves = False

    return {
        "total_samples": int(len(data)),
        "feature_count": len(INPUT_COLUMNS),
        "missing_total": missing_total,
        "missing_by_column": missing_by_column,
        "duplicate_rows": duplicate_rows,
        "outlier_rows": int(rows_with_outliers.sum()),
        "outlier_summary": outlier_summary,
        "target_analysis": {
            "target_name": TARGET_COLUMN,
            "minimum": round(float(runtime.min()), 4),
            "maximum": round(float(runtime.max()), 4),
            "skewness": round(target_skewness, 4),
            "log_skewness": (
                round(log_target_skewness, 4)
                if log_target_skewness is not None
                else None
            ),
            "log_transform_improves": bool(log_transform_improves)
        }
    }
def get_regression_data_split():
    data = load_dataset()

    X = data[INPUT_COLUMNS]
    y = data[TARGET_COLUMN]

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42
    )

    return X_train, X_test, y_train, y_test

def build_regression_models():
    models = {
        "Linear Regression": Pipeline([
            ("scaler", StandardScaler()),
            ("model", LinearRegression())
        ]),

        "Ridge Regression": Pipeline([
            ("scaler", StandardScaler()),
            ("model", Ridge(alpha=1.0))
        ]),

        "Lasso Regression": Pipeline([
            ("scaler", StandardScaler()),
            ("model", Lasso(alpha=0.001, max_iter=10000))
        ]),

        "Decision Tree": DecisionTreeRegressor(
            random_state=42
        ),

        "Random Forest": RandomForestRegressor(
            n_estimators=200,
            random_state=42,
            n_jobs=-1
        ),

        "Gradient Boosting": GradientBoostingRegressor(
            n_estimators=100,
            learning_rate=0.1,
            max_depth=3,
            random_state=42
        ),

        "KNN Regression": Pipeline([
            ("scaler", StandardScaler()),
            ("model", KNeighborsRegressor(
                n_neighbors=5,
                weights="distance",
                n_jobs=-1
            ))
        ]),

        "Linear SVR": Pipeline([
            ("scaler", StandardScaler()),
            ("model", LinearSVR(
                C=1.0,
                max_iter=10000,
                random_state=42
            ))
        ])
    }

    return models

def get_regression_setup_data():
    X_train, X_test, y_train, y_test = get_regression_data_split()

    models = build_regression_models()

    model_details = [
        {
            "name": "Linear Regression",
            "category": "Linear",
            "description": "مدل پایه برای یادگیری رابطه خطی میان ویژگی‌ها و زمان اجرا.",
            "scaling": True
        },
        {
            "name": "Ridge Regression",
            "category": "Regularized Linear",
            "description": "رگرسیون خطی همراه با جریمه L2 برای کنترل ضرایب.",
            "scaling": True
        },
        {
            "name": "Lasso Regression",
            "category": "Regularized Linear",
            "description": "رگرسیون خطی همراه با جریمه L1 برای کاهش برخی ضرایب.",
            "scaling": True
        },
        {
            "name": "Decision Tree",
            "category": "Tree-Based",
            "description": "یادگیری روابط غیرخطی با استفاده از ساختار درخت تصمیم.",
            "scaling": False
        },
        {
            "name": "Random Forest",
            "category": "Ensemble",
            "description": "ترکیب چندین درخت تصمیم برای افزایش پایداری پیش‌بینی.",
            "scaling": False
        },
        {
            "name": "Gradient Boosting",
            "category": "Ensemble",
            "description": "ساخت تدریجی مدل‌های درختی برای کاهش خطای پیش‌بینی.",
            "scaling": False
        },
        {
            "name": "KNN Regression",
            "category": "Instance-Based",
            "description": "پیش‌بینی زمان اجرا با استفاده از نمونه‌های مشابه.",
            "scaling": True
        },
        {
            "name": "Linear SVR",
            "category": "Support Vector",
            "description": "رگرسیون بردار پشتیبان با کرنل خطی.",
            "scaling": True
        }
    ]

    return {
        "dataset_samples": len(X_train) + len(X_test),
        "feature_count": len(INPUT_COLUMNS),
        "target_name": TARGET_COLUMN,
        "train_test_ratio": {
            "train": 80,
            "test": 20
        },
        "train_samples": len(X_train),
        "test_samples": len(X_test),
        "models_count": len(models),
        "models": model_details
    }


def train_and_evaluate_models():
    X_train, X_test, y_train, y_test = get_regression_data_split()

    models = build_regression_models()

    results = []

    total_start_time = time.perf_counter()

    for model_name, model in models.items():
        try:
            training_start_time = time.perf_counter()

            model.fit(X_train, y_train)

            training_time = time.perf_counter() - training_start_time

            prediction_start_time = time.perf_counter()

            predictions = model.predict(X_test)

            prediction_time = time.perf_counter() - prediction_start_time

            mae = mean_absolute_error(y_test, predictions)
            rmse = np.sqrt(mean_squared_error(y_test, predictions))
            r2 = r2_score(y_test, predictions)

            results.append({
                "name": model_name,
                "status": "success",
                "mae": round(float(mae), 4),
                "rmse": round(float(rmse), 4),
                "r2": round(float(r2), 4),
                "training_time": round(training_time, 3),
                "prediction_time": round(prediction_time, 3),
                "error": None
            })

        except Exception as error:
            results.append({
                "name": model_name,
                "status": "failed",
                "mae": None,
                "rmse": None,
                "r2": None,
                "training_time": None,
                "prediction_time": None,
                "error": str(error)
            })

    total_time = time.perf_counter() - total_start_time

    successful_results = [
        result for result in results
        if result["status"] == "success"
    ]

    successful_results.sort(
        key=lambda result: result["rmse"]
    )

    failed_results = [
        result for result in results
        if result["status"] == "failed"
    ]

    sorted_results = successful_results + failed_results

    best_model = (
        successful_results[0]
        if successful_results
        else None
    )

    return {
        "dataset_samples": len(X_train) + len(X_test),
        "train_samples": len(X_train),
        "test_samples": len(X_test),
        "feature_count": len(INPUT_COLUMNS),
        "target_name": TARGET_COLUMN,
        "target_unit": "milliseconds",
        "models_count": len(models),
        "successful_models": len(successful_results),
        "failed_models": len(failed_results),
        "total_time": round(total_time, 3),
        "best_model": best_model,
        "results": sorted_results
    }

def get_leakage_check_data():
    data = load_dataset()

    X = data[INPUT_COLUMNS]

    groups = pd.factorize(
        pd.MultiIndex.from_frame(X),
        sort=False
    )[0]

    unique_groups = int(len(np.unique(groups)))
    duplicate_rows = int(len(data) - unique_groups)

    random_train_indices, random_test_indices = train_test_split(
        np.arange(len(data)),
        test_size=0.2,
        random_state=42
    )

    random_train_groups = set(groups[random_train_indices])
    random_test_groups = set(groups[random_test_indices])

    overlapping_groups = (
        random_train_groups & random_test_groups
    )

    test_rows_with_seen_groups = int(
        np.isin(
            groups[random_test_indices],
            list(random_train_groups)
        ).sum()
    )

    group_splitter = GroupShuffleSplit(
        n_splits=1,
        test_size=0.2,
        random_state=42
    )

    group_train_indices, group_test_indices = next(
        group_splitter.split(X, groups=groups)
    )

    group_train_groups = set(groups[group_train_indices])
    group_test_groups = set(groups[group_test_indices])

    group_overlap = (
        group_train_groups & group_test_groups
    )

    return {
        "total_samples": int(len(data)),
        "unique_configurations": unique_groups,
        "duplicate_rows": duplicate_rows,
        "random_split": {
            "train_samples": int(len(random_train_indices)),
            "test_samples": int(len(random_test_indices)),
            "overlapping_configurations": len(overlapping_groups),
            "test_rows_with_seen_configurations": test_rows_with_seen_groups,
            "test_rows_with_seen_configurations_percentage": round(
                test_rows_with_seen_groups / len(random_test_indices) * 100,
                2
            )
        },
        "group_split": {
            "train_samples": int(len(group_train_indices)),
            "test_samples": int(len(group_test_indices)),
            "train_configurations": len(group_train_groups),
            "test_configurations": len(group_test_groups),
            "overlapping_configurations": len(group_overlap)
        }
    }

def train_and_evaluate_grouped_models():
    data = load_dataset()

    X = data[INPUT_COLUMNS]
    y = data[TARGET_COLUMN]

    groups = pd.factorize(
        pd.MultiIndex.from_frame(X),
        sort=False
    )[0]

    splitter = GroupShuffleSplit(
        n_splits=1,
        test_size=0.2,
        random_state=42
    )

    train_indices, test_indices = next(
        splitter.split(X, y, groups=groups)
    )

    X_train = X.iloc[train_indices]
    X_test = X.iloc[test_indices]

    y_train = y.iloc[train_indices]
    y_test = y.iloc[test_indices]

    models = build_regression_models()

    results = []

    total_start_time = time.perf_counter()

    for model_name, model in models.items():
        try:
            training_start_time = time.perf_counter()

            model.fit(X_train, y_train)

            training_time = time.perf_counter() - training_start_time

            prediction_start_time = time.perf_counter()

            predictions = model.predict(X_test)

            prediction_time = time.perf_counter() - prediction_start_time

            mae = mean_absolute_error(y_test, predictions)
            rmse = np.sqrt(mean_squared_error(y_test, predictions))
            r2 = r2_score(y_test, predictions)

            results.append({
                "name": model_name,
                "status": "success",
                "mae": round(float(mae), 4),
                "rmse": round(float(rmse), 4),
                "r2": round(float(r2), 4),
                "training_time": round(training_time, 3),
                "prediction_time": round(prediction_time, 3),
                "error": None
            })

        except Exception as error:
            results.append({
                "name": model_name,
                "status": "failed",
                "mae": None,
                "rmse": None,
                "r2": None,
                "training_time": None,
                "prediction_time": None,
                "error": str(error)
            })

    total_time = time.perf_counter() - total_start_time

    successful_results = [
        result for result in results
        if result["status"] == "success"
    ]

    successful_results.sort(
        key=lambda result: result["rmse"]
    )

    failed_results = [
        result for result in results
        if result["status"] == "failed"
    ]

    sorted_results = successful_results + failed_results

    return {
        "split_method": "GroupShuffleSplit",
        "dataset_samples": len(data),
        "train_samples": len(X_train),
        "test_samples": len(X_test),
        "train_configurations": int(len(np.unique(groups[train_indices]))),
        "test_configurations": int(len(np.unique(groups[test_indices]))),
        "feature_count": len(INPUT_COLUMNS),
        "target_name": TARGET_COLUMN,
        "target_unit": "milliseconds",
        "models_count": len(models),
        "successful_models": len(successful_results),
        "failed_models": len(failed_results),
        "total_time": round(total_time, 3),
        "best_model": (
            successful_results[0]
            if successful_results
            else None
        ),
        "results": sorted_results
    }

def get_prediction_form_data():
    data = load_dataset()

    feature_details = []

    for column in INPUT_COLUMNS:
        values = sorted(data[column].unique().tolist())

        feature_details.append({
            "name": column,
            "values": [int(value) for value in values],
            "min": int(min(values)),
            "max": int(max(values))
        })

    return {
        "target_name": TARGET_COLUMN,
        "target_unit": "milliseconds",
        "matrix_size": "2048 × 2048",
        "feature_count": len(INPUT_COLUMNS),
        "models": MODEL_NAMES,
        "features": feature_details
    }


def train_prediction_model(model_name):
    global _prediction_models

    if model_name not in MODEL_NAMES:
        raise ValueError("مدل انتخاب‌شده معتبر نیست.")

    data = load_dataset()

    X = data[INPUT_COLUMNS]
    y = data[TARGET_COLUMN]

    models = build_regression_models()
    model = models[model_name]

    start_time = time.perf_counter()

    model.fit(X, y)

    training_time = time.perf_counter() - start_time

    model_data = {
        "model": model,
        "feature_columns": INPUT_COLUMNS,
        "target_column": TARGET_COLUMN,
        "model_name": model_name,
        "dataset_samples": len(data)
    }

    model_path = MODEL_PATHS[model_name]

    joblib.dump(model_data, model_path)

    _prediction_models[model_name] = model

    return {
        "status": "success",
        "model_name": model_name,
        "dataset_samples": len(data),
        "training_time": round(training_time, 3),
        "model_path": model_path.name
    }


def get_prediction_model(model_name):
    global _prediction_models

    if model_name not in MODEL_NAMES:
        raise ValueError("مدل انتخاب‌شده معتبر نیست.")

    if model_name in _prediction_models:
        return _prediction_models[model_name]

    model_path = MODEL_PATHS[model_name]

    if model_path.exists():
        model_data = joblib.load(model_path)

        if (
            model_data["feature_columns"] == INPUT_COLUMNS
            and model_data["target_column"] == TARGET_COLUMN
            and model_data["model_name"] == model_name
        ):
            _prediction_models[model_name] = model_data["model"]
            return _prediction_models[model_name]

    train_prediction_model(model_name)

    return _prediction_models[model_name]


def predict_runtime(input_data, model_name):
    if not isinstance(input_data, dict):
        raise ValueError("ورودی پیش‌بینی باید یک شیء معتبر باشد.")

    if model_name not in MODEL_NAMES:
        raise ValueError("مدل انتخاب‌شده معتبر نیست.")

    missing_columns = [
        column for column in INPUT_COLUMNS
        if column not in input_data
    ]

    extra_columns = [
        column for column in input_data
        if column not in INPUT_COLUMNS
    ]

    if missing_columns:
        raise ValueError(
            f"Missing input features: {missing_columns}"
        )

    if extra_columns:
        raise ValueError(
            f"Unexpected input features: {extra_columns}"
        )

    data = load_dataset()

    prediction_input = {}

    for column in INPUT_COLUMNS:
        try:
            value = float(input_data[column])
        except (TypeError, ValueError):
            raise ValueError(
                f"Invalid value for feature: {column}"
            )

        if not np.isfinite(value):
            raise ValueError(
                f"Value for {column} must be finite."
            )

        allowed_values = set(data[column].unique())

        if value not in allowed_values:
            raise ValueError(
                f"Invalid value for {column}. "
                f"Allowed values: {sorted(allowed_values)}"
            )

        prediction_input[column] = value

    model = get_prediction_model(model_name)

    input_df = pd.DataFrame(
        [prediction_input],
        columns=INPUT_COLUMNS
    )

    start_time = time.perf_counter()

    prediction = model.predict(input_df)[0]

    prediction_time = time.perf_counter() - start_time

    return {
        "model_name": model_name,
        "predicted_runtime": round(float(prediction), 4),
        "unit": "milliseconds",
        "prediction_time": round(prediction_time, 6),
        "input_features": prediction_input
    }
