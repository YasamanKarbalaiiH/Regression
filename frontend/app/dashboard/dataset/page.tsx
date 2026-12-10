"use client";

import { useEffect, useState } from "react";
import {
  Database,
  Info,
  Activity,
  Clock3,
  Layers3,
  Target,
} from "lucide-react";

interface Feature {
  name: string;
  description: string;
  type: string;
}

interface FeatureStatistic {
  name: string;
  min: number;
  max: number;
  mean: number;
  unique_values: number;
}

interface RunStatistic {
  name: string;
  min: number;
  max: number;
  mean: number;
}

interface DatasetData {
  dataset_name: string;
  source: string;
  description: string;
  total_samples: number;
  total_columns: number;
  input_feature_count: number;
  original_output_count: number;
  missing_values: number;
  input_features: Feature[];
  feature_statistics: FeatureStatistic[];
  run_columns: string[];
  run_statistics: RunStatistic[];
  target: {
    name: string;
    description: string;
    unit: string;
    statistics: {
      min: number;
      max: number;
      mean: number;
      median: number;
      std: number;
    };
  };
}

const featureTranslations: Record<string, string> = {
  MWG: "اندازه بلوک کاری در بُعد M",
  NWG: "اندازه بلوک کاری در بُعد N",
  KWG: "اندازه بلوک کاری در بُعد K",
  MDIMC: "اندازه محلی Workgroup در بُعد M برای ماتریس C",
  NDIMC: "اندازه محلی Workgroup در بُعد N برای ماتریس C",
  MDIMA: "تنظیم ابعاد محلی برای ماتریس A",
  NDIMB: "تنظیم ابعاد محلی برای ماتریس B",
  KWI: "ضریب بازکردن حلقه در Kernel",
  VWM: "عرض برداری در بُعد M",
  VWN: "عرض برداری در بُعد N",
  STRM: "فعال‌سازی دسترسی Stride برای ماتریس M",
  STRN: "فعال‌سازی دسترسی Stride برای ماتریس N",
  SA: "فعال‌سازی ذخیره‌سازی دستی داده‌های ماتریس A",
  SB: "فعال‌سازی ذخیره‌سازی دستی داده‌های ماتریس B",
};

const typeTranslations: Record<string, string> = {
  Ordinal: "ترتیبی",
  Binary: "دودویی",
};

const statisticLabels: Record<string, string> = {
  min: "حداقل مقدار",
  max: "حداکثر مقدار",
  mean: "میانگین",
  median: "میانه",
  std: "انحراف معیار",
};

function formatNumber(value: number) {
  return value.toLocaleString("en-US", {
    maximumFractionDigits: 3,
  });
}

export default function DatasetPage() {
  const [data, setData] = useState<DatasetData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchDataset() {
      try {
        const response = await fetch("http://127.0.0.1:8000/api/dataset");

        if (!response.ok) {
          throw new Error("Dataset request failed");
        }

        const result = await response.json();
        setData(result);
      } catch {
        setError("ارتباط با سرور پایتون برقرار نشد.");
      } finally {
        setLoading(false);
      }
    }

    fetchDataset();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center" dir="rtl">
        <p className="text-text-secondary">در حال دریافت اطلاعات دیتاست...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div
        className="rounded-2xl border border-red/20 bg-red-bg p-5 text-red"
        dir="rtl"
      >
        {error || "اطلاعاتی برای نمایش وجود ندارد."}
      </div>
    );
  }

  const summaryCards = [
    {
      title: "تعداد نمونه‌ها",
      value: data.total_samples,
      icon: Database,
    },
    {
      title: "تعداد ستون‌ها",
      value: data.total_columns,
      icon: Layers3,
    },
    {
      title: "متغیرهای ورودی",
      value: data.input_feature_count,
      icon: Activity,
    },
    {
      title: "مقادیر گمشده",
      value: data.missing_values,
      icon: Target,
    },
  ];

  return (
    <div
      className="w-full min-w-0 space-y-5 sm:space-y-8 animate-page-enter"
      dir="rtl"
    >
      {/* Page Header */}
      <section>
        <p className="mb-2 text-xs sm:text-sm text-text-secondary">
          شناخت و بررسی داده‌ها
        </p>

        <h1 className="text-xl sm:text-2xl font-bold text-text-primary">
          معرفی دیتاست
        </h1>

        <p className="mt-3 max-w-4xl text-sm sm:text-base text-text-secondary leading-7 sm:leading-8">
          این مجموعه داده برای بررسی و پیش‌بینی زمان اجرای عملیات ضرب دو ماتریس
          روی پردازنده گرافیکی استفاده می‌شود. اطلاعات آن شامل تنظیمات مختلف
          Kernel و اندازه‌گیری زمان اجرای محاسبات است.
        </p>
      </section>

      {/* Summary Cards */}
      <section className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {summaryCards.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="min-w-0 rounded-xl sm:rounded-2xl border border-border bg-white p-3 sm:p-5 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs sm:text-sm text-text-secondary">
                  {item.title}
                </p>

                <Icon
                  size={19}
                  className="shrink-0 text-primary-dark sm:size-6"
                />
              </div>

              <p
                dir="ltr"
                className="mt-3 text-xl sm:text-2xl font-bold text-text-primary text-right"
              >
                {formatNumber(item.value)}
              </p>
            </div>
          );
        })}
      </section>

      {/* Dataset Information */}
      <section className="rounded-xl sm:rounded-2xl border border-border bg-white p-4 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <Database className="shrink-0 text-primary-dark" size={22} />

          <h2 className="text-base sm:text-lg font-bold text-text-primary">
            اطلاعات دیتاست
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm text-text-secondary">نام دیتاست</p>

            <p className="mt-2 wrap-break-word text-sm sm:text-base font-semibold text-text-primary">
              {data.dataset_name}
            </p>
          </div>

          <div className="min-w-0">
            <p className="text-xs sm:text-sm text-text-secondary">منبع داده</p>

            <p className="mt-2 wrap-break-word text-sm sm:text-base font-semibold text-text-primary">
              {data.source}
            </p>
          </div>
        </div>
      </section>

      {/* Input Features */}
      <section className="min-w-0 rounded-xl sm:rounded-2xl border border-border bg-white p-4 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <Info className="shrink-0 text-primary-dark" size={22} />

          <h2 className="text-base sm:text-lg font-bold text-text-primary">
            معرفی متغیرهای ورودی
          </h2>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead>
              <tr className="border-b border-border text-text-secondary">
                <th className="p-3">نام متغیر</th>
                <th className="p-3">توضیحات</th>
                <th className="p-3">نوع متغیر</th>
              </tr>
            </thead>

            <tbody>
              {data.input_features.map((feature) => (
                <tr
                  key={feature.name}
                  className="border-b border-border last:border-0 hover:bg-background/60 transition-colors"
                >
                  <td className="p-3 font-semibold" dir="ltr">
                    {feature.name}
                  </td>

                  <td className="p-3">
                    {featureTranslations[feature.name] ?? feature.description}
                  </td>

                  <td className="p-3">
                    {typeTranslations[feature.type] ?? feature.type}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {data.input_features.map((feature) => (
            <div
              key={feature.name}
              className="rounded-xl border border-border bg-background/50 p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <span
                  dir="ltr"
                  className="rounded-lg bg-primary-light px-3 py-1.5 text-sm font-bold text-text-primary"
                >
                  {feature.name}
                </span>

                <span className="rounded-full border border-border bg-white px-3 py-1 text-xs text-text-secondary">
                  {typeTranslations[feature.type] ?? feature.type}
                </span>
              </div>

              <p className="text-sm leading-7 text-text-secondary">
                {featureTranslations[feature.name] ?? feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Statistics */}
      <section className="min-w-0 rounded-xl sm:rounded-2xl border border-border bg-white p-4 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <Activity className="shrink-0 text-primary-dark" size={22} />

          <h2 className="text-base sm:text-lg font-bold text-text-primary">
            آمار متغیرهای ورودی
          </h2>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead>
              <tr className="border-b border-border text-text-secondary">
                <th className="p-3">متغیر</th>
                <th className="p-3">حداقل</th>
                <th className="p-3">حداکثر</th>
                <th className="p-3">میانگین</th>
                <th className="p-3">تعداد مقادیر یکتا</th>
              </tr>
            </thead>

            <tbody>
              {data.feature_statistics.map((item) => (
                <tr
                  key={item.name}
                  className="border-b border-border last:border-0 hover:bg-background/60 transition-colors"
                >
                  <td className="p-3 font-semibold" dir="ltr">
                    {item.name}
                  </td>

                  <td className="p-3" dir="ltr">
                    {formatNumber(item.min)}
                  </td>

                  <td className="p-3" dir="ltr">
                    {formatNumber(item.max)}
                  </td>

                  <td className="p-3" dir="ltr">
                    {formatNumber(item.mean)}
                  </td>

                  <td className="p-3" dir="ltr">
                    {formatNumber(item.unique_values)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:hidden">
          {data.feature_statistics.map((item) => (
            <div
              key={item.name}
              className="rounded-xl border border-border bg-background/50 p-4"
            >
              <div className="mb-4">
                <span
                  dir="ltr"
                  className="inline-block rounded-lg bg-primary-light px-3 py-1.5 text-sm font-bold text-text-primary"
                >
                  {item.name}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-text-secondary">حداقل مقدار</p>
                  <p
                    dir="ltr"
                    className="mt-1 text-sm font-semibold text-right"
                  >
                    {formatNumber(item.min)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-text-secondary">حداکثر مقدار</p>
                  <p
                    dir="ltr"
                    className="mt-1 text-sm font-semibold text-right"
                  >
                    {formatNumber(item.max)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-text-secondary">میانگین</p>
                  <p
                    dir="ltr"
                    className="mt-1 text-sm font-semibold text-right"
                  >
                    {formatNumber(item.mean)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-text-secondary">
                    تعداد مقادیر یکتا
                  </p>
                  <p
                    dir="ltr"
                    className="mt-1 text-sm font-semibold text-right"
                  >
                    {formatNumber(item.unique_values)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Target and Runtime Information */}
      <section className="rounded-xl sm:rounded-2xl border border-border bg-white p-4 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <Clock3 className="shrink-0 text-primary-dark" size={22} />

          <h2 className="text-base sm:text-lg font-bold text-text-primary">
            متغیر هدف و زمان‌های ثبت‌شده
          </h2>
        </div>

        <p className="text-sm sm:text-base leading-7 text-text-secondary">
          متغیر هدف پروژه از میانگین چهار اندازه‌گیری مستقل زمان اجرا به دست
          می‌آید. واحد اندازه‌گیری زمان، میلی‌ثانیه (ms) است.
        </p>

        {/* Run Statistics */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {data.run_statistics.map((run) => (
            <div
              key={run.name}
              className="rounded-xl border border-border bg-background/50 p-4"
            >
              <p
                dir="ltr"
                className="text-sm font-bold text-text-primary text-right"
              >
                {run.name}
              </p>

              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-text-secondary">میانگین</span>

                  <span dir="ltr" className="text-sm font-semibold">
                    {formatNumber(run.mean)} ms
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-text-secondary">حداقل</span>

                  <span dir="ltr" className="text-sm font-semibold">
                    {formatNumber(run.min)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-text-secondary">حداکثر</span>

                  <span dir="ltr" className="text-sm font-semibold">
                    {formatNumber(run.max)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Target Statistics */}
        <div className="mt-6 border-t border-border pt-5">
          <h3 className="mb-4 text-sm sm:text-base font-bold text-text-primary">
            آمار زمان اجرای میانگین
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">
            {Object.entries(data.target.statistics).map(([key, value]) => (
              <div key={key} className="rounded-xl bg-background p-3 sm:p-4">
                <p className="text-xs sm:text-sm text-text-secondary">
                  {statisticLabels[key] ?? key}
                </p>

                <p
                  dir="ltr"
                  className="mt-2 text-base sm:text-lg font-bold text-text-primary text-right"
                >
                  {formatNumber(value)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
