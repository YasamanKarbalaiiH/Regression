"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Activity,
  BrainCircuit,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Cpu,
  Database,
  LoaderCircle,
  RotateCcw,
  Sparkles,
  Target,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

interface Feature {
  name: string;
  values: number[];
  min: number;
  max: number;
}

interface PredictionSetup {
  models: string[];
  target_name: string;
  target_unit: string;
  matrix_size: string;
  feature_count: number;
  features: Feature[];
}

interface PredictionResult {
  model_name: string;
  predicted_runtime: number;
  unit: string;
  prediction_time: number;
  input_features: Record<string, number>;
}

const FEATURE_INFO: Record<string, string> = {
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
  STRM: "فعال‌سازی دسترسی Stride در بُعد M",
  STRN: "فعال‌سازی دسترسی Stride در بُعد N",
  SA: "فعال‌سازی ذخیره‌سازی دستی داده‌های ماتریس A",
  SB: "فعال‌سازی ذخیره‌سازی دستی داده‌های ماتریس B",
};

const formatNumber = (value: number, digits = 4) =>
  new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);

const formatInteger = (value: number) =>
  new Intl.NumberFormat("en-US").format(value);

async function getErrorMessage(response: Response, fallback: string) {
  const result = (await response.json().catch(() => null)) as {
    detail?: unknown;
  } | null;

  return typeof result?.detail === "string" ? result.detail : fallback;
}

export default function PredictionPage() {
  const [setup, setSetup] = useState<PredictionSetup | null>(null);
  const [values, setValues] = useState<Record<string, number>>({});
  const [selectedModel, setSelectedModel] = useState("");
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);

  const [loading, setLoading] = useState(true);
  const [predicting, setPredicting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSetup = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/prediction/setup`);

        if (!response.ok) {
          throw new Error(
            await getErrorMessage(
              response,
              "دریافت اطلاعات فرم پیش‌بینی ناموفق بود.",
            ),
          );
        }

        const result: PredictionSetup = await response.json();

        setSetup(result);
        setSelectedModel(result.models[0] ?? "");

        const initialValues = Object.fromEntries(
          result.features.map((feature) => [feature.name, feature.values[0]]),
        ) as Record<string, number>;

        setValues(initialValues);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "ارتباط با سرور برقرار نشد.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSetup();
  }, []);

  const handleValueChange = (name: string, value: number) => {
    setValues((previous) => ({
      ...previous,
      [name]: value,
    }));

    setPrediction(null);
  };

  const handleReset = () => {
    if (!setup) return;

    const initialValues = Object.fromEntries(
      setup.features.map((feature) => [feature.name, feature.values[0]]),
    ) as Record<string, number>;

    setValues(initialValues);
    setPrediction(null);
    setError("");
  };

  const handlePredict = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!setup) return;

    try {
      setPredicting(true);
      setError("");
      setPrediction(null);

      const response = await fetch(`${API_URL}/api/prediction/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model_name: selectedModel,
          input_features: values,
        }),
      });

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(
            response,
            "پیش‌بینی زمان اجرا با خطا مواجه شد.",
          ),
        );
      }

      const result: PredictionResult = await response.json();
      setPrediction(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "اجرای پیش‌بینی ناموفق بود.",
      );
    } finally {
      setPredicting(false);
    }
  };

  const formIsReady =
    setup !== null &&
    selectedModel !== "" &&
    setup.models.includes(selectedModel) &&
    setup.features.length === Object.keys(values).length &&
    setup.features.every((feature) => values[feature.name] !== undefined);

  return (
    <div className="space-y-7 pb-8" dir="rtl">
      <div>
        <div className="mb-2 flex items-center gap-2 text-primary-dark">
          <Activity size={23} />
          <span className="text-sm font-semibold">
            تخمین عملکرد محاسبات GPU
          </span>
        </div>

        <h1 className="text-2xl font-bold text-text-primary md:text-3xl">
          پیش‌بینی زمان اجرا
        </h1>

        <p className="mt-3 max-w-3xl text-sm leading-7 text-text-secondary">
          در این بخش می‌توان با انتخاب تنظیمات مختلف Kernel، زمان اجرای عملیات
          ضرب ماتریس‌ها روی GPU را تخمین زد. امکان انتخاب بین ۸ مدل رگرسیون وجود
          دارد و هر مدل با استفاده از ۱۴ ویژگی ورودی، میانگین زمان اجرا را
          پیش‌بینی می‌کند.
        </p>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={BrainCircuit}
          title="مدل پیش‌بینی"
          value={selectedModel || "انتخاب مدل"}
          description="Selected Regression Model"
          compact
        />

        <SummaryCard
          icon={Database}
          title="تعداد ویژگی‌ها"
          value={formatInteger(setup?.feature_count ?? 14)}
          description="Input Features"
        />

        <SummaryCard
          icon={Cpu}
          title="ابعاد ماتریس"
          value={setup?.matrix_size ?? "2048 × 2048"}
          description="Matrix Dimensions"
          compact
        />

        <SummaryCard
          icon={Target}
          title="متغیر هدف"
          value={setup?.target_name ?? "Runtime_mean"}
          description="Target Variable"
          compact
        />
      </section>

      <section className="rounded-2xl border border-border bg-white p-5 shadow-sm md:p-6">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-bg p-3 text-primary-dark">
              <Cpu size={22} />
            </div>

            <div>
              <h2 className="font-bold text-text-primary">
                تنظیم پارامترهای GPU
              </h2>
              <p className="mt-1 text-xs leading-6 text-text-secondary">
                مقدار هر ویژگی را از گزینه‌های موجود در دیتاست انتخاب کنید.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            disabled={!setup || predicting}
            className="flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-text-secondary transition-all duration-300 hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw size={16} />
            بازنشانی مقادیر
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 rounded-xl bg-background p-8">
            <LoaderCircle
              size={22}
              className="animate-spin text-primary-dark"
            />
            <span className="text-sm text-text-secondary">
              در حال دریافت ویژگی‌های دیتاست...
            </span>
          </div>
        ) : error && !setup ? (
          <div className="flex items-center gap-2 rounded-xl bg-red-bg p-4 text-sm text-red">
            <CircleAlert size={19} />
            {error}
          </div>
        ) : setup ? (
          <form onSubmit={handlePredict}>
            <div className="mb-6 rounded-xl border border-border bg-background p-4">
              <label
                htmlFor="regression-model"
                className="mb-3 block text-sm font-bold text-text-primary"
              >
                انتخاب مدل رگرسیون
              </label>

              <select
                id="regression-model"
                value={selectedModel}
                onChange={(event) => {
                  setSelectedModel(event.target.value);
                  setPrediction(null);
                }}
                disabled={predicting}
                className="w-full rounded-lg border border-border bg-white px-3 py-3 text-sm font-semibold text-text-primary outline-none transition focus:border-primary-dark focus:ring-2 focus:ring-primary-light disabled:cursor-not-allowed disabled:opacity-60"
                dir="ltr"
              >
                {setup.models.map((model) => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
              </select>

              <p className="mt-2 text-xs leading-6 text-text-secondary">
                مدلی را انتخاب کنید که می‌خواهید برای تخمین زمان اجرای GPU
                استفاده شود.
              </p>
              <p className="mt-2 text-xs  text-text-secondary">
                بهترین مدل : Random Forest
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {setup.features.map((feature) => (
                <div
                  key={feature.name}
                  className="rounded-xl border border-border bg-white p-4 transition-all duration-300 hover:border-primary hover:shadow-sm"
                >
                  <label
                    htmlFor={`feature-${feature.name}`}
                    className="mb-2 block text-sm font-bold text-text-primary"
                    dir="ltr"
                  >
                    {feature.name}
                  </label>

                  <p className="mb-3 min-h-10 text-xs leading-6 text-text-secondary">
                    {FEATURE_INFO[feature.name] ?? feature.name}
                  </p>

                  <select
                    id={`feature-${feature.name}`}
                    value={values[feature.name] ?? ""}
                    onChange={(event) =>
                      handleValueChange(
                        feature.name,
                        Number(event.target.value),
                      )
                    }
                    disabled={predicting}
                    className="w-full rounded-lg border border-border bg-background px-3 py-3 text-sm font-semibold text-text-primary outline-none transition focus:border-primary-dark focus:ring-2 focus:ring-primary-light disabled:cursor-not-allowed disabled:opacity-60"
                    dir="ltr"
                  >
                    {feature.values.map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>

                  <p className="mt-2 text-[11px] text-text-muted" dir="ltr">
                    Min: {feature.min} | Max: {feature.max}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-xl bg-purple-bg p-4">
              <div className="flex items-start gap-3">
                <CircleAlert
                  size={19}
                  className="mt-0.5 shrink-0 text-primary-dark"
                />
                <p className="text-xs leading-7 text-text-secondary">
                  فقط مقادیر موجود در دیتاست قابل انتخاب هستند. مدل پیش‌بینی بر
                  اساس همین ترکیب از ۱۴ ویژگی، میانگین زمان اجرای چهار
                  اندازه‌گیری را تخمین می‌زند.
                </p>
              </div>
            </div>

            {error && (
              <div className="mt-5 flex items-center gap-2 rounded-xl bg-red-bg p-4 text-sm text-red">
                <CircleAlert size={19} />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={!formIsReady || predicting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-bold text-text-primary transition-all duration-300 ease-out hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-52"
            >
              {predicting ? (
                <>
                  <LoaderCircle size={19} className="animate-spin" />
                  در حال پیش‌بینی...
                </>
              ) : (
                <>
                  <Sparkles size={19} />
                  پیش‌بینی زمان اجرا
                </>
              )}
            </button>
          </form>
        ) : null}
      </section>

      {predicting && (
        <section className="rounded-2xl border border-border bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <LoaderCircle
              size={22}
              className="animate-spin text-primary-dark"
            />
            <div>
              <h2 className="font-bold text-text-primary">
                مدل در حال محاسبه است
              </h2>
              <p className="mt-1 text-xs leading-6 text-text-secondary">
                در حال ارسال تنظیمات به مدل {selectedModel} و دریافت نتیجه...
              </p>
            </div>
          </div>
        </section>
      )}

      {prediction && (
        <>
          <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
            <div className="border-b border-border bg-green-bg p-5 md:p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-white p-3 text-text-primary">
                  <CheckCircle2 size={23} />
                </div>

                <div>
                  <h2 className="font-bold text-text-primary">
                    پیش‌بینی با موفقیت انجام شد
                  </h2>
                  <p className="mt-1 text-xs text-text-secondary">
                    نتیجه تخمین مدل {prediction.model_name}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 md:p-6">
              <div className="rounded-xl bg-background p-5 sm:col-span-2">
                <div className="flex items-center gap-2 text-text-secondary">
                  <Clock3 size={19} />
                  <span className="text-sm">زمان اجرای پیش‌بینی‌شده</span>
                </div>

                <div className="mt-4 flex flex-wrap items-baseline gap-2">
                  <span
                    className="text-4xl font-bold text-text-primary md:text-5xl"
                    dir="ltr"
                  >
                    {formatNumber(prediction.predicted_runtime)}
                  </span>
                  <span className="text-sm font-semibold text-text-secondary">
                    میلی‌ثانیه
                  </span>
                </div>

                <p className="mt-3 text-xs leading-6 text-text-muted">
                  این مقدار، میانگین زمان اجرای تخمینی برای تنظیمات انتخاب‌شده
                  است و اندازه‌گیری مستقیم جدید روی GPU نیست.
                </p>
              </div>

              <MetricBox
                title="مدل استفاده‌شده"
                value={prediction.model_name}
              />

              <MetricBox
                title="زمان پاسخ مدل"
                value={`${formatNumber(prediction.prediction_time, 6)} ثانیه`}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-white p-5 shadow-sm md:p-6">
            <div className="mb-5">
              <h2 className="font-bold text-text-primary">
                جزئیات تنظیمات انتخاب‌شده
              </h2>
              <p className="mt-1 text-xs leading-6 text-text-secondary">
                مقادیری که برای تولید این پیش‌بینی به مدل ارسال شده‌اند.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {setup?.features.map((feature) => (
                <div
                  key={feature.name}
                  className="rounded-xl bg-background p-4"
                >
                  <p className="text-xs text-text-secondary" dir="ltr">
                    {feature.name}
                  </p>
                  <p
                    className="mt-2 text-lg font-bold text-text-primary"
                    dir="ltr"
                  >
                    {prediction.input_features[feature.name]}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
      <section>
        <div className="mt-6 rounded-xl bg-white p-4">
          <div className="flex items-start gap-3">
            <CircleAlert
              size={19}
              className="mt-0.5 shrink-0 text-primary-dark"
            />
            <p className="text-xs leading-7 text-text-secondary">
              هدف این پروژه، پیش‌بینی زمان اجرای الگوریتم SGEMM (ضرب ماتریس‌ها
              با دقت 32 بیتی) روی پردازنده گرافیکی با استفاده از یادگیری ماشین
              است. در ابتدا از دیتاست SGEMM موجود در مخزن UCI استفاده شد که شامل
              241600 نمونه، 14 ویژگی مربوط به تنظیمات اجرای الگوریتم و 4 ستون
              مربوط به زمان اجرا است. از آنجا که زمان‌های این دیتاست مربوط به
              GPU مدل GTX 680 بودند، از آن‌ها برای آموزش مدل نهایی استفاده نشد و
              فقط برای انتخاب پیکربندی‌ها به کار رفتند. سپس 1000 پیکربندی متفاوت
              از 14 پارامتر الگوریتم انتخاب و با استفاده از ابزار CLTune به‌صورت
              واقعی روی GPU مدل NVIDIA Tesla T4 اجرا شدند. زمان اجرای هر
              پیکربندی اندازه‌گیری و در یک دیتاست جدید ذخیره شد. میانگین زمان
              اجرا در این دیتاست 14.3058 میلی‌ثانیه و میانه آن 9.6 میلی‌ثانیه
              بود. در مرحله بعد، دیتاست جدید برای آموزش مدل Random Forest
              Regressor استفاده شد و داده‌ها به دو بخش 800 نمونه برای آموزش و
              200 نمونه برای آزمون تقسیم شدند. نتایج ارزیابی مدل شامل MAE برابر
              4.1725 میلی‌ثانیه، RMSE برابر 7.3506 میلی‌ثانیه و ضریب تعیین R²
              برابر 0.6083 بود. برای بررسی عملی مدل، یک پیکربندی انتخاب شد که
              زمان اجرای آن توسط مدل 13.6848 میلی‌ثانیه پیش‌بینی شد. سپس همان
              پیکربندی 5 بار روی Tesla T4 اجرا شد و زمان‌های 12.8، 11.3، 8.6،
              8.6 و 9.3 میلی‌ثانیه به دست آمد. میانه زمان واقعی برابر 9.3
              میلی‌ثانیه بود؛ بنابراین خطای مطلق پیش‌بینی 4.3848 میلی‌ثانیه و
              خطای نسبی آن 47.15 درصد محاسبه شد. در نهایت، این پروژه نشان داد که
              می‌توان با اندازه‌گیری واقعی عملکرد پیکربندی‌های مختلف روی GPU، یک
              دیتاست اختصاصی ایجاد کرد و با استفاده از الگوریتم Random Forest
              زمان اجرای پیکربندی‌های دیگر را پیش‌بینی کرد؛ هرچند نتایج نشان
              می‌دهند که مدل هنوز جای بهبود دارد.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function SummaryCard({
  icon: Icon,
  title,
  value,
  description,
  compact = false,
}: {
  icon: typeof BrainCircuit;
  title: string;
  value: string;
  description: string;
  compact?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-border bg-white p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg">
      <div className="mb-4 flex items-center justify-between gap-2">
        <span className="text-sm text-text-secondary">{title}</span>
        <div className="rounded-xl bg-purple-bg p-2.5 text-primary-dark">
          <Icon size={20} />
        </div>
      </div>

      <p
        className={`break-all font-bold text-text-primary ${
          compact ? "text-base" : "text-2xl"
        }`}
        dir="ltr"
      >
        {value}
      </p>

      <p className="mt-2 text-xs text-text-muted">{description}</p>
    </div>
  );
}

function MetricBox({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-xl bg-background p-3">
      <p className="text-xs text-text-secondary">{title}</p>
      <p
        className="mt-2 break-all text-sm font-bold text-text-primary"
        dir="ltr"
      >
        {value}
      </p>
    </div>
  );
}
