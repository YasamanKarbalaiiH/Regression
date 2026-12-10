from pathlib import Path

import pandas as pd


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