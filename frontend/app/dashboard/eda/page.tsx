"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  Database,
  Clock3,
  Layers3,
  Target,
  ChartColumn,
  Info,
  AlertCircle,
} from "lucide-react";

interface DistributionBin {
  label: string;
  start: number;
  end: number;
  count: number;
}

interface FeatureValue {
  value: number;
  count: number;
}

interface FeatureDistribution {
  name: string;
  values: FeatureValue[];
}

interface EDAData {
  total_samples: number;
  feature_count: number;
  missing_values: number;
  target_name: string;
  target_unit: string;
  target_statistics: {
    min: number;
    max: number;
    mean: number;
    median: number;
    std: number;
    skewness: number;
  };
  runtime_distribution: DistributionBin[];
  feature_distributions: FeatureDistribution[];
}

interface CorrelationRow {
  feature: string;
  values: number[];
}

interface CorrelationData {
  columns: string[];
  matrix: CorrelationRow[];
  target_correlations: {
    feature: string;
    correlation: number;
  }[];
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
  STRM: "تنظیم دسترسی Stride در جهت M",
  STRN: "تنظیم دسترسی Stride در جهت N",
  SA: "تنظیم ذخیره‌سازی محلی ماتریس A",
  SB: "تنظیم ذخیره‌سازی محلی ماتریس B",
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

function getSkewnessDescription(value: number) {
  if (Math.abs(value) < 0.5) {
    return "توزیع تقریباً متقارن";
  }

  if (value >= 0.5) {
    return "چولگی مثبت";
  }

  return "چولگی منفی";
}

function getCorrelationColor(value: number) {
  const intensity = Math.round(Math.abs(value) * 70);

  if (value > 0) {
    return `color-mix(in srgb, var(--color-red) ${intensity}%, var(--color-white))`;
  }

  if (value < 0) {
    return `color-mix(in srgb, var(--color-blue) ${intensity}%, var(--color-white))`;
  }

  return "var(--color-background)";
}

export default function EDAPage() {
  const [correlationData, setCorrelationData] =
    useState<CorrelationData | null>(null);

  const [correlationError, setCorrelationError] = useState("");
  const [data, setData] = useState<EDAData | null>(null);
  const [selectedFeature, setSelectedFeature] = useState("MWG");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchEDA() {
      try {
        const response = await fetch("http://127.0.0.1:8000/api/eda");

        if (!response.ok) {
          throw new Error("EDA request failed");
        }

        const result: EDAData = await response.json();

        setData(result);

        if (result.feature_distributions.length > 0) {
          setSelectedFeature(result.feature_distributions[0].name);
        }
      } catch {
        setError("ارتباط با سرور پایتون برقرار نشد.");
      } finally {
        setLoading(false);
      }
    }

    fetchEDA();
  }, []);

  useEffect(() => {
    async function fetchCorrelation() {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/api/eda/correlation",
        );

        if (!response.ok) {
          throw new Error("Correlation request failed");
        }

        const result: CorrelationData = await response.json();

        setCorrelationData(result);
      } catch {
        setCorrelationError("دریافت اطلاعات تحلیل همبستگی با خطا مواجه شد.");
      }
    }

    fetchCorrelation();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center" dir="rtl">
        <div className="text-center">
          <Activity
            size={30}
            className="mx-auto mb-3 animate-pulse text-primary-dark"
          />
          <p className="text-sm text-text-secondary">
            در حال تحلیل و دریافت اطلاعات داده‌ها...
          </p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div
        className="flex items-center gap-3 rounded-2xl border border-red/20 bg-red-bg p-5 text-red"
        dir="rtl"
      >
        <AlertCircle size={22} />
        <p>{error || "اطلاعاتی برای نمایش وجود ندارد."}</p>
      </div>
    );
  }

  const statistics = data.target_statistics;

  const summaryCards = [
    {
      title: "تعداد نمونه‌ها",
      value: data.total_samples,
      icon: Database,
    },
    {
      title: "تعداد ویژگی‌های ورودی",
      value: data.feature_count,
      icon: Layers3,
    },
    {
      title: "مقادیر گمشده",
      value: data.missing_values,
      icon: Target,
    },
    {
      title: "میانگین زمان اجرا",
      value: `${formatNumber(statistics.mean)} ms`,
      icon: Clock3,
    },
  ];

  const selectedDistribution =
    data.feature_distributions.find((item) => item.name === selectedFeature) ??
    data.feature_distributions[0];

  const maxRuntimeCount = Math.max(
    ...data.runtime_distribution.map((item) => item.count),
    1,
  );

  const maxFeatureCount = Math.max(
    ...(selectedDistribution?.values.map((item) => item.count) ?? []),
    1,
  );

  const targetStatistics = Object.entries(statistics).filter(
    ([key]) => key !== "skewness",
  );

  return (
    <div
      className="w-full min-w-0 space-y-5 sm:space-y-8 animate-page-enter"
      dir="rtl"
    >
      {/* Page Header */}

      <section>
        <p className="mb-2 text-xs sm:text-sm text-text-secondary">
          شناخت، بررسی و تحلیل آماری داده‌ها
        </p>

        <h1 className="text-xl sm:text-2xl font-bold text-text-primary">
          تحلیل اکتشافی داده‌ها
        </h1>

        <p className="mt-3 max-w-4xl text-sm sm:text-base leading-7 sm:leading-8 text-text-secondary">
          در این بخش توزیع متغیر هدف و ویژگی‌های ورودی بررسی می‌شود. هدف از
          تحلیل اکتشافی، شناخت ساختار آماری داده‌ها، شناسایی الگوها و آماده‌سازی
          بهتر آن‌ها برای آموزش مدل‌های رگرسیون است.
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
                className="mt-3 wrap-break-word text-xl sm:text-2xl font-bold text-text-primary text-right"
              >
                {formatNumber(
                  typeof item.value === "number" ? item.value : Number.NaN,
                ) === "NaN"
                  ? item.value
                  : formatNumber(item.value as number)}
              </p>
            </div>
          );
        })}
      </section>

      {/* Runtime Distribution */}

      <section className="min-w-0 rounded-xl sm:rounded-2xl border border-border bg-white p-4 sm:p-6">
        <div className="mb-2 flex items-center gap-3">
          <BarChart3 className="shrink-0 text-primary-dark" size={22} />

          <h2 className="text-base sm:text-lg font-bold text-text-primary">
            توزیع زمان اجرای GPU
          </h2>
        </div>

        <p className="mb-6 text-xs sm:text-sm leading-7 text-text-secondary">
          این نمودار نشان می‌دهد چه تعداد از نمونه‌های دیتاست در هر بازه زمانی
          قرار گرفته‌اند.
        </p>

        <div className="w-full min-w-0">
          <div
            className="flex h-52 items-end gap-1 sm:gap-2 border-b border-border pb-1"
            dir="ltr"
          >
            {data.runtime_distribution.map((item, index) => {
              const height = (item.count / maxRuntimeCount) * 100;

              return (
                <div
                  key={`${item.start}-${index}`}
                  className="group relative flex h-full min-w-0 flex-1 items-end justify-center"
                >
                  <div
                    title={`${item.label} ms: ${formatNumber(item.count)} samples`}
                    className="w-full rounded-t-sm bg-primary transition-all duration-300 hover:bg-orange"
                    style={{
                      height: `${Math.max(height, 1)}%`,
                    }}
                  />
                </div>
              );
            })}
          </div>

          <div
            className="mt-3 flex justify-between gap-2 text-[10px] sm:text-xs text-text-secondary"
            dir="ltr"
          >
            <span>
              {formatNumber(data.runtime_distribution[0]?.start ?? 0)}
            </span>

            <span>
              {formatNumber(
                data.runtime_distribution[
                  Math.floor(data.runtime_distribution.length / 2)
                ]?.start ?? 0,
              )}
            </span>

            <span>
              {formatNumber(
                data.runtime_distribution[data.runtime_distribution.length - 1]
                  ?.end ?? 0,
              )}
            </span>
          </div>

          <div className="mt-4 flex items-center justify-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-primary" />

            <span className="text-xs text-text-secondary">
              تعداد نمونه‌ها در هر بازه زمانی
            </span>
          </div>
        </div>

        <div className="mt-6 rounded-xl bg-background p-3 sm:p-4">
          <div className="flex items-start gap-2">
            <Info size={18} className="mt-0.5 shrink-0 text-primary-dark" />

            <p className="text-xs sm:text-sm leading-7 text-text-secondary">
              هر ستون نمودار نشان‌دهنده تعداد نمونه‌هایی است که زمان اجرای
              میانگین آن‌ها در بازه مشخص‌شده قرار دارد. محور افقی زمان اجرا
              برحسب میلی‌ثانیه و محور عمودی تعداد نمونه‌ها را نشان می‌دهد.
            </p>
          </div>
        </div>
      </section>

      {/* Target Statistics */}

      <section className="rounded-xl sm:rounded-2xl border border-border bg-white p-4 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <Clock3 className="shrink-0 text-primary-dark" size={22} />

          <h2 className="text-base sm:text-lg font-bold text-text-primary">
            آمار توصیفی زمان اجرا
          </h2>
        </div>

        <p className="mb-5 text-sm leading-7 text-text-secondary">
          در این قسمت، شاخص‌های آماری متغیر هدف
          <span dir="ltr" className="mx-1 font-semibold">
            Runtime_mean
          </span>
          بررسی می‌شوند. این متغیر از میانگین چهار اندازه‌گیری زمان اجرا به دست
          آمده است.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">
          {targetStatistics.map(([key, value]) => (
            <div
              key={key}
              className="rounded-xl border border-border bg-background p-3 sm:p-4"
            >
              <p className="text-xs sm:text-sm text-text-secondary">
                {statisticLabels[key] ?? key}
              </p>

              <p
                dir="ltr"
                className="mt-2 wrap-break-word text-base sm:text-lg font-bold text-text-primary text-right"
              >
                {formatNumber(value)}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl border border-border p-4">
            <p className="text-xs text-text-secondary">ضریب چولگی (Skewness)</p>

            <p
              dir="ltr"
              className="mt-2 text-lg font-bold text-text-primary text-right"
            >
              {formatNumber(statistics.skewness)}
            </p>
          </div>

          <div className="rounded-xl border border-border p-4">
            <p className="text-xs text-text-secondary">تفسیر تقریبی توزیع</p>

            <p className="mt-2 text-sm font-bold text-text-primary">
              {getSkewnessDescription(statistics.skewness)}
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-background p-3 sm:p-4">
          <p className="text-xs sm:text-sm leading-7 text-text-secondary">
            چولگی، میزان عدم تقارن توزیع داده‌ها را نشان می‌دهد. مقدار مثبت
            نشان‌دهنده کشیدگی بیشتر دنباله توزیع به سمت مقادیر بزرگ‌تر و مقدار
            منفی نشان‌دهنده کشیدگی بیشتر به سمت مقادیر کوچک‌تر است.
          </p>
        </div>
      </section>

      {/* Feature Distribution */}

      <section className="min-w-0 rounded-xl sm:rounded-2xl border border-border bg-white p-4 sm:p-6">
        <div className="mb-2 flex items-center gap-3">
          <ChartColumn className="shrink-0 text-primary-dark" size={22} />

          <h2 className="text-base sm:text-lg font-bold text-text-primary">
            توزیع ویژگی‌های ورودی
          </h2>
        </div>

        <p className="mb-5 text-xs sm:text-sm leading-7 text-text-secondary">
          در این قسمت می‌توانیم هرکدام از ۱۴ ویژگی ورودی را انتخاب کنیم و
          فراوانی مقادیر مختلف آن را در دیتاست بررسی کنیم.
        </p>

        <div className="mb-5">
          <label
            htmlFor="feature-select"
            className="mb-2 block text-sm font-semibold text-text-primary"
          >
            انتخاب ویژگی
          </label>

          <select
            id="feature-select"
            value={selectedFeature}
            onChange={(event) => setSelectedFeature(event.target.value)}
            className="w-full sm:max-w-md rounded-xl border border-border bg-white px-4 py-3 text-sm text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            {data.feature_distributions.map((feature) => (
              <option key={feature.name} value={feature.name}>
                {feature.name} -{" "}
                {featureTranslations[feature.name] ?? feature.name}
              </option>
            ))}
          </select>
        </div>

        {selectedDistribution && (
          <>
            <div className="mb-5 rounded-xl bg-background p-4">
              <p
                dir="ltr"
                className="text-base font-bold text-text-primary text-right"
              >
                {selectedDistribution.name}
              </p>

              <p className="mt-2 text-xs sm:text-sm leading-7 text-text-secondary">
                {featureTranslations[selectedDistribution.name] ??
                  selectedDistribution.name}
              </p>

              <div className="mt-3 flex flex-wrap gap-4 text-xs text-text-secondary">
                <span>
                  تعداد مقادیر یکتا:{" "}
                  <strong className="text-text-primary">
                    {formatNumber(selectedDistribution.values.length)}
                  </strong>
                </span>

                <span>
                  تعداد نمونه‌ها:{" "}
                  <strong className="text-text-primary">
                    {formatNumber(
                      selectedDistribution.values.reduce(
                        (sum, item) => sum + item.count,
                        0,
                      ),
                    )}
                  </strong>
                </span>
              </div>
            </div>

            <div className="space-y-4">
              {selectedDistribution.values.map((item) => {
                const percentage = (item.count / maxFeatureCount) * 100;

                return (
                  <div
                    key={item.value}
                    className="grid grid-cols-[42px_minmax(0,1fr)_75px] items-center gap-3"
                  >
                    <span
                      dir="ltr"
                      className="text-sm font-semibold text-text-primary text-right"
                    >
                      {formatNumber(item.value)}
                    </span>

                    <div className="h-3 overflow-hidden rounded-full bg-background">
                      <div
                        className="h-full rounded-full bg-orange transition-all duration-500"
                        style={{
                          width: `${percentage}%`,
                        }}
                      />
                    </div>

                    <span
                      dir="ltr"
                      className="text-xs text-text-secondary text-left"
                    >
                      {formatNumber(item.count)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-orange" />

              <span className="text-xs text-text-secondary">
                تعداد تکرار هر مقدار در دیتاست
              </span>
            </div>
          </>
        )}
      </section>
      {/* Correlation Analysis */}
      <section className="space-y-6 animate-page-enter">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-bg text-primary-dark">
            <Activity size={22} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-text-primary">
              تحلیل همبستگی
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              بررسی رابطه خطی میان ویژگی‌ها و زمان اجرای عملیات
            </p>
          </div>
        </div>

        {correlationError && (
          <div className="rounded-xl border border-border bg-red-bg p-4 text-sm text-red">
            {correlationError}
          </div>
        )}

        {!correlationData && !correlationError && (
          <div className="rounded-xl border border-border bg-white p-8 text-center text-text-secondary">
            در حال دریافت اطلاعات همبستگی...
          </div>
        )}

        {correlationData && (
          <>
            {/* Target Correlations */}
            <div className="rounded-2xl border border-border bg-white p-5 shadow-sm">
              <div className="mb-5">
                <h3 className="font-bold text-text-primary">
                  همبستگی ویژگی‌ها با زمان اجرا
                </h3>
                <p className="mt-1 text-sm text-text-secondary">
                  میزان و جهت رابطه هر ویژگی با Runtime_mean
                </p>
              </div>

              <div className="mb-5 flex flex-wrap gap-4 text-xs text-text-secondary">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-sm bg-red" />
                  همبستگی مثبت
                </div>

                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-sm bg-blue" />
                  همبستگی منفی
                </div>
              </div>

              <div className="mb-4 flex justify-between text-xs text-text-muted">
                <span>-1</span>
                <span>0</span>
                <span>+1</span>
              </div>

              <div className="space-y-5">
                {correlationData.target_correlations.map((item) => {
                  const value = item.correlation;
                  const percentage = Math.abs(value) * 50;

                  return (
                    <div
                      key={item.feature}
                      className="grid grid-cols-[65px_1fr_55px] items-center gap-3"
                    >
                      <span className="text-sm font-semibold text-text-primary">
                        {item.feature}
                      </span>

                      <div className="relative h-5 overflow-hidden rounded-full bg-background">
                        <div className="absolute left-1/2 top-0 h-full w-px bg-border" />

                        <div
                          className={`absolute top-0 h-full rounded-full ${
                            value >= 0 ? "bg-red" : "bg-blue"
                          }`}
                          style={{
                            width: `${percentage}%`,
                            left: value >= 0 ? "50%" : "auto",
                            right: value < 0 ? "50%" : "auto",
                          }}
                        />
                      </div>

                      <span
                        className={`text-left text-sm font-bold tabular-nums ${
                          value > 0
                            ? "text-red"
                            : value < 0
                              ? "text-blue"
                              : "text-text-secondary"
                        }`}
                      >
                        {value > 0 ? "+" : ""}
                        {value.toFixed(3)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 rounded-xl bg-yellow-bg p-4 text-sm leading-7 text-text-secondary">
                هرچه قدرمطلق ضریب همبستگی به 1 نزدیک‌تر باشد، رابطه خطی قوی‌تر
                است. مقدار مثبت نشان‌دهنده رابطه مستقیم و مقدار منفی نشان‌دهنده
                رابطه معکوس است.
              </div>
            </div>

            {/* Correlation Matrix */}
            <div className="rounded-2xl border border-border bg-white p-5 shadow-sm">
              <div className="mb-5">
                <h3 className="font-bold text-text-primary">ماتریس همبستگی</h3>
                <p className="mt-1 text-sm text-text-secondary">
                  بررسی همبستگی بین تمام ۱۴ ویژگی ورودی و متغیر هدف
                </p>
              </div>

              <div className="mb-4 flex flex-wrap gap-4 text-xs text-text-secondary">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-sm bg-red" />
                  مثبت
                </div>

                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-sm bg-blue" />
                  منفی
                </div>

                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-sm border border-border bg-background" />
                  نزدیک صفر
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="min-w-250 w-full border-collapse text-center text-xs">
                  <thead>
                    <tr className="bg-background">
                      <th className="sticky left-0 z-20 min-w-27.5 border-b border-r border-border bg-background p-3 text-text-primary">
                        ویژگی
                      </th>

                      {correlationData.columns.map((column) => (
                        <th
                          key={column}
                          className="min-w-16.25 border-b border-border p-3 font-semibold text-text-primary"
                        >
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {correlationData.matrix.map((row) => (
                      <tr key={row.feature} className="hover:bg-yellow-bg/40">
                        <th className="sticky left-0 z-10 border-r border-b border-border bg-white p-3 text-left font-semibold text-text-primary">
                          {row.feature}
                        </th>

                        {row.values.map((value, index) => (
                          <td
                            key={`${row.feature}-${index}`}
                            className="border-b border-border p-2"
                          >
                            <div
                              className="mx-auto flex h-9 w-12 items-center justify-center rounded-md font-semibold tabular-nums"
                              style={{
                                backgroundColor: getCorrelationColor(value),
                                color:
                                  Math.abs(value) > 0.65
                                    ? "var(--color-white)"
                                    : "var(--color-text-primary)",
                              }}
                            >
                              {value.toFixed(2)}
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-4 text-xs leading-6 text-text-secondary">
                مقادیر قطر اصلی ماتریس برابر با 1 هستند؛ زیرا هر ویژگی با خودش
                همبستگی کامل دارد. رنگ‌ها جهت و شدت همبستگی را نشان می‌دهند.
              </p>
            </div>

            {/* Interpretation */}
            <div className="rounded-2xl border border-border bg-white p-5">
              <div className="flex items-center gap-2">
                <Info size={19} className="text-primary-dark" />
                <h3 className="font-bold text-text-primary">
                  نکات مهم در تحلیل همبستگی
                </h3>
              </div>

              <ul className="mt-3 space-y-2 text-sm leading-7 text-text-secondary">
                <li>ضریب نزدیک به +1 نشان‌دهنده رابطه خطی مثبت قوی است.</li>
                <li>ضریب نزدیک به -1 نشان‌دهنده رابطه خطی منفی قوی است.</li>
                <li>ضریب نزدیک به صفر نشان‌دهنده رابطه خطی ضعیف است.</li>
                <li>همبستگی به‌تنهایی رابطه علت و معلولی را اثبات نمی‌کند.</li>
              </ul>
            </div>
          </>
        )}
      </section>

      {/* EDA Summary */}

      <section className="rounded-xl sm:rounded-2xl border border-border bg-white p-4 sm:p-6">
        <div className="mb-4 flex items-center gap-3">
          <Info className="shrink-0 text-primary-dark" size={22} />

          <h2 className="text-base sm:text-lg font-bold text-text-primary">
            راهنمای تفسیر تحلیل اکتشافی
          </h2>
        </div>

        <div className="space-y-3 text-xs sm:text-sm leading-7 text-text-secondary">
          <p>
            <strong className="text-text-primary">
              نمودار توزیع زمان اجرا:
            </strong>{" "}
            برای شناخت محدوده‌هایی که بیشترین تعداد نمونه‌ها در آن‌ها قرار دارند
            استفاده می‌شود.
          </p>

          <p>
            <strong className="text-text-primary">آمار توصیفی:</strong> برای
            شناخت مرکز، پراکندگی و عدم تقارن زمان‌های اجرا استفاده می‌شود.
          </p>

          <p>
            <strong className="text-text-primary">توزیع ویژگی‌ها:</strong> نشان
            می‌دهد هر مقدار از تنظیمات Kernel چند بار در نمونه‌های دیتاست تکرار
            شده است.
          </p>
        </div>
      </section>
    </div>
  );
}
