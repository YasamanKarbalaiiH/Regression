"use client";

import { useEffect, useState } from "react";
import {
  Database,
  AlertTriangle,
  CheckCircle2,
  Info,
  Activity,
  SlidersHorizontal,
} from "lucide-react";

interface MissingColumn {
  column: string;
  missing_count: number;
}

interface OutlierColumn {
  column: string;
  outlier_count: number;
  lower_bound: number;
  upper_bound: number;
}

interface TargetAnalysis {
  target_name: string;
  minimum: number;
  maximum: number;
  skewness: number;
  log_skewness: number | null;
  log_transform_improves: boolean;
}

interface PreprocessingData {
  total_samples: number;
  feature_count: number;
  missing_total: number;
  missing_by_column: MissingColumn[];
  duplicate_rows: number;
  outlier_rows: number;
  outlier_summary: OutlierColumn[];
  target_analysis: TargetAnalysis;
}

function formatNumber(value: number) {
  return value.toLocaleString("en-US");
}

function StatusLabel({
  passed,
  successText,
  warningText,
}: {
  passed: boolean;
  successText: string;
  warningText: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
        passed
          ? "bg-green-bg text-text-primary"
          : "bg-yellow-bg text-primary-dark"
      }`}
    >
      {passed ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
      {passed ? successText : warningText}
    </span>
  );
}

export default function PreprocessingPage() {
  const [data, setData] = useState<PreprocessingData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPreprocessingData() {
      try {
        const response = await fetch("http://127.0.0.1:8000/api/preprocessing");

        if (!response.ok) {
          throw new Error("Preprocessing request failed");
        }

        const result: PreprocessingData = await response.json();
        setData(result);
      } catch {
        setError("دریافت اطلاعات پیش‌پردازش با خطا مواجه شد.");
      } finally {
        setLoading(false);
      }
    }

    fetchPreprocessingData();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-100 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-border border-t-primary" />
          <p className="mt-4 text-sm text-text-secondary">
            در حال بررسی کیفیت داده‌ها...
          </p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-border bg-red-bg p-6 text-center">
        <AlertTriangle className="mx-auto mb-3 text-red" size={28} />
        <p className="font-semibold text-red">
          {error || "اطلاعاتی دریافت نشد."}
        </p>
        <p className="mt-2 text-sm text-text-secondary">
          اتصال بک‌اند و آدرس API را بررسی کن.
        </p>
      </div>
    );
  }

  const target = data.target_analysis;

  return (
    <div className="animate-page-enter space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-bg text-primary-dark">
            <SlidersHorizontal size={23} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-text-primary">
              پیش‌پردازش داده‌ها
            </h1>
            <p className="mt-1 text-sm text-text-secondary">
              بررسی کیفیت و آماده‌سازی داده‌ها برای آموزش مدل‌های رگرسیون
            </p>
          </div>
        </div>

        <span className="w-fit rounded-full border border-border bg-white px-3 py-1.5 text-xs font-medium text-text-secondary">
          {formatNumber(data.total_samples)} نمونه داده
        </span>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-border bg-white p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-secondary">تعداد نمونه‌ها</span>
            <div className="rounded-lg bg-yellow-bg p-2 text-primary-dark">
              <Database size={19} />
            </div>
          </div>
          <p className="mt-4 text-2xl font-bold text-text-primary">
            {formatNumber(data.total_samples)}
          </p>
          <p className="mt-1 text-xs text-text-muted">
            تعداد کل ردیف‌های دیتاست
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-secondary">ویژگی‌های ورودی</span>
            <div className="rounded-lg bg-blue-bg p-2 text-text-secondary">
              <Activity size={19} />
            </div>
          </div>
          <p className="mt-4 text-2xl font-bold text-text-primary">
            {data.feature_count}
          </p>
          <p className="mt-1 text-xs text-text-muted">متغیرهای ورودی مدل</p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-secondary">مقادیر گمشده</span>
            <div className="rounded-lg bg-green-bg p-2 text-text-secondary">
              <CheckCircle2 size={19} />
            </div>
          </div>
          <p className="mt-4 text-2xl font-bold text-text-primary">
            {formatNumber(data.missing_total)}
          </p>
          <p className="mt-1 text-xs text-text-muted">مجموع مقادیر خالی</p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-sm text-text-secondary">
              ردیف‌های دارای داده پرت
            </span>
            <div className="rounded-lg bg-red-bg p-2 text-red">
              <AlertTriangle size={19} />
            </div>
          </div>
          <p className="mt-4 text-2xl font-bold text-text-primary">
            {formatNumber(data.outlier_rows)}
          </p>
          <p className="mt-1 text-xs text-text-muted">بر اساس روش IQR</p>
        </div>
      </div>

      {/* Data Quality */}
      <section className="rounded-2xl border border-border bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="font-bold text-text-primary">بررسی کیفیت داده‌ها</h2>
          <p className="mt-1 text-sm text-text-secondary">
            وضعیت مقادیر گمشده و ردیف‌های تکراری
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border p-4">
            <div>
              <p className="font-semibold text-text-primary">مقادیر گمشده</p>
              <p className="mt-1 text-sm text-text-secondary">
                {formatNumber(data.missing_total)} مقدار خالی در دیتاست
              </p>
            </div>

            <StatusLabel
              passed={data.missing_total === 0}
              successText="بدون مقدار گمشده"
              warningText="نیازمند بررسی"
            />
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-border p-4">
            <div>
              <p className="font-semibold text-text-primary">ردیف‌های تکراری</p>
              <p className="mt-1 text-sm text-text-secondary">
                {formatNumber(data.duplicate_rows)} ردیف تکراری
              </p>
            </div>

            <StatusLabel
              passed={data.duplicate_rows === 0}
              successText="بدون ردیف تکراری"
              warningText="نیازمند بررسی"
            />
          </div>
        </div>

        {/* Missing Values - Desktop Table */}
        {data.missing_by_column.length > 0 && (
          <>
            <div className="mt-5 hidden overflow-x-auto md:block">
              <table className="w-full min-w-100 text-sm">
                <thead>
                  <tr className="border-b border-border text-right text-text-secondary">
                    <th className="p-3">نام ستون</th>
                    <th className="p-3">تعداد مقادیر گمشده</th>
                  </tr>
                </thead>
                <tbody>
                  {data.missing_by_column.map((item) => (
                    <tr
                      key={item.column}
                      className="border-b border-border last:border-0"
                    >
                      <td className="p-3 font-medium text-text-primary">
                        {item.column}
                      </td>
                      <td className="p-3 text-red">
                        {formatNumber(item.missing_count)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Missing Values - Mobile Cards */}
            <div className="mt-5 grid grid-cols-1 gap-3 md:hidden">
              {data.missing_by_column.map((item) => (
                <div
                  key={item.column}
                  className="rounded-xl border border-border bg-background p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-text-primary">
                      {item.column}
                    </span>
                    <span className="rounded-lg bg-red-bg px-3 py-1 text-sm font-bold text-red">
                      {formatNumber(item.missing_count)}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-text-secondary">
                    تعداد مقادیر گمشده
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Outlier Analysis */}
      <section className="rounded-2xl border border-border bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-start gap-3">
          <div className="rounded-lg bg-orange/10 p-2 text-orange">
            <AlertTriangle size={20} />
          </div>
          <div>
            <h2 className="font-bold text-text-primary">بررسی داده‌های پرت</h2>
            <p className="mt-1 text-sm text-text-secondary">
              شناسایی مقادیر خارج از محدوده طبیعی با استفاده از روش IQR
            </p>
          </div>
        </div>

        <div className="mb-5 rounded-xl bg-yellow-bg p-4 text-sm leading-7 text-text-secondary">
          در این روش، محدوده قابل قبول هر ستون با استفاده از چارک اول، چارک سوم
          و فاصله بین چارکی محاسبه می‌شود. مقادیر خارج از این محدوده به‌عنوان
          داده پرت علامت‌گذاری می‌شوند.
        </div>

        {/* Outliers - Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-162.5 text-sm">
            <thead>
              <tr className="border-b border-border bg-background text-right text-text-secondary">
                <th className="p-3">ویژگی</th>
                <th className="p-3">تعداد داده پرت</th>
                <th className="p-3">حد پایین</th>
                <th className="p-3">حد بالا</th>
              </tr>
            </thead>

            <tbody>
              {data.outlier_summary.map((item) => (
                <tr
                  key={item.column}
                  className="border-b border-border last:border-0"
                >
                  <td className="p-3 font-semibold text-text-primary">
                    {item.column}
                  </td>
                  <td className="p-3">
                    <span
                      className={
                        item.outlier_count > 0
                          ? "font-semibold text-orange"
                          : "text-text-secondary"
                      }
                    >
                      {formatNumber(item.outlier_count)}
                    </span>
                  </td>
                  <td className="p-3 text-text-secondary">
                    {item.lower_bound.toFixed(3)}
                  </td>
                  <td className="p-3 text-text-secondary">
                    {item.upper_bound.toFixed(3)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Outliers - Mobile Cards */}
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {data.outlier_summary.map((item) => (
            <div
              key={item.column}
              className="rounded-xl border border-border bg-background p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <span className="font-bold text-text-primary">
                  {item.column}
                </span>

                <span
                  className={`rounded-lg px-3 py-1 text-sm font-bold ${
                    item.outlier_count > 0
                      ? "bg-yellow-bg text-orange"
                      : "bg-green-bg text-text-secondary"
                  }`}
                >
                  {formatNumber(item.outlier_count)} داده پرت
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-text-muted">حد پایین</p>
                  <p className="mt-1 text-sm font-semibold text-text-primary">
                    {item.lower_bound.toFixed(3)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-text-muted">حد بالا</p>
                  <p className="mt-1 text-sm font-semibold text-text-primary">
                    {item.upper_bound.toFixed(3)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-4 text-xs leading-6 text-text-secondary">
          تعداد ردیف‌های دارای داده پرت ممکن است با مجموع تعداد داده‌های پرت
          ستون‌ها متفاوت باشد؛ چون یک ردیف می‌تواند در چند ستون مقدار پرت داشته
          باشد. هیچ مقداری در این مرحله حذف نشده است.
        </p>
      </section>

      {/* Target Transformation */}
      <section className="rounded-2xl border border-border bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-start gap-3">
          <div className="rounded-lg bg-purple-bg p-2 text-primary-dark">
            <Activity size={20} />
          </div>
          <div>
            <h2 className="font-bold text-text-primary">
              بررسی تبدیل لگاریتمی متغیر هدف
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              بررسی توزیع Runtime_mean برای انتخاب روش مناسب آموزش
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border p-4">
            <p className="text-sm text-text-secondary">چولگی قبل از تبدیل</p>
            <p className="mt-2 text-2xl font-bold text-text-primary">
              {target.skewness.toFixed(4)}
            </p>
          </div>

          <div className="rounded-xl border border-border p-4">
            <p className="text-sm text-text-secondary">چولگی بعد از log1p</p>
            <p className="mt-2 text-2xl font-bold text-text-primary">
              {target.log_skewness === null
                ? "نامشخص"
                : target.log_skewness.toFixed(4)}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-xl bg-background p-4">
          <div className="flex items-center gap-2">
            {target.log_transform_improves ? (
              <CheckCircle2 size={19} className="text-green" />
            ) : (
              <Info size={19} className="text-primary-dark" />
            )}

            <p className="font-semibold text-text-primary">
              {target.log_transform_improves
                ? "تبدیل لگاریتمی چولگی را کاهش داده است."
                : "تبدیل لگاریتمی چولگی را کاهش نداده است."}
            </p>
          </div>

          <p className="mt-2 text-sm leading-7 text-text-secondary">
            این مقایسه به‌تنهایی برای انتخاب نهایی تبدیل کافی نیست. در مرحله
            مدل‌سازی، عملکرد مدل با و بدون تبدیل لگاریتمی مقایسه خواهد شد.
          </p>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border p-4">
            <p className="text-xs text-text-muted">حداقل زمان اجرا</p>
            <p className="mt-2 font-bold text-text-primary">
              {target.minimum.toFixed(4)} ms
            </p>
          </div>

          <div className="rounded-xl border border-border p-4">
            <p className="text-xs text-text-muted">حداکثر زمان اجرا</p>
            <p className="mt-2 font-bold text-text-primary">
              {target.maximum.toFixed(4)} ms
            </p>
          </div>
        </div>
      </section>

      {/* Preprocessing Decisions */}
      <section className="rounded-2xl border border-border bg-white p-5">
        <div className="flex items-center gap-2">
          <Info size={20} className="text-primary-dark" />
          <h2 className="font-bold text-text-primary">تصمیم‌های پیش‌پردازش</h2>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-7 text-text-secondary">
          <p>
            <strong className="text-text-primary">مقادیر گمشده:</strong>{" "}
            {data.missing_total === 0
              ? "نیازی به جایگزینی مقادیر گمشده نیست."
              : "ابتدا باید ستون‌های دارای مقدار گمشده بررسی شوند."}
          </p>

          <p>
            <strong className="text-text-primary">داده‌های تکراری:</strong>{" "}
            {data.duplicate_rows === 0
              ? "ردیف تکراری شناسایی نشده است."
              : "ردیف‌های تکراری باید پیش از حذف از نظر اعتبار بررسی شوند."}
          </p>

          <p>
            <strong className="text-text-primary">داده‌های پرت:</strong> مقادیر
            شناسایی‌شده فعلاً حذف نمی‌شوند؛ اعتبار آن‌ها باید بررسی شود.
          </p>

          <p>
            <strong className="text-text-primary">مقیاس‌بندی:</strong> برای
            مدل‌های حساس به مقیاس، مانند KNN و SVR، مقیاس‌بندی را پس از تقسیم
            داده‌ها و در Pipeline انجام می‌دهیم.
          </p>

          <p>
            <strong className="text-text-primary">تبدیل متغیر هدف:</strong> اثر
            log1p را هنگام آموزش و ارزیابی مدل‌ها بررسی می‌کنیم.
          </p>
        </div>
      </section>
    </div>
  );
}
