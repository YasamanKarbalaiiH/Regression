"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  BrainCircuit,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Database,
  LoaderCircle,
  Play,
  ShieldCheck,
  Target,
  XCircle,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

interface ModelResult {
  name: string;
  status: string;
  mae: number | null;
  rmse: number | null;
  r2: number | null;
  training_time: number | null;
  prediction_time: number | null;
  error: string | null;
}

interface EvaluationData {
  split_method: string;
  dataset_samples: number;
  train_samples: number;
  test_samples: number;
  train_configurations: number;
  test_configurations: number;
  feature_count: number;
  target_name: string;
  target_unit: string;
  models_count: number;
  successful_models: number;
  failed_models: number;
  total_time: number;
  best_model: string | null;
  results: ModelResult[];
}

interface LeakageData {
  total_samples: number;
  unique_configurations: number;
  duplicate_rows: number;
  random_split: {
    train_samples: number;
    test_samples: number;
    overlapping_configurations: number;
    test_rows_with_seen_configurations: number;
    test_rows_with_seen_configurations_percentage: number;
  };
  group_split: {
    train_samples: number;
    test_samples: number;
    train_configurations: number;
    test_configurations: number;
    overlapping_configurations: number;
  };
}

const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-US").format(value);

const formatDecimal = (value: number | null, digits = 4) =>
  value === null || !Number.isFinite(value) ? "—" : value.toFixed(digits);

const formatTime = (value: number | null) =>
  value === null || !Number.isFinite(value) ? "—" : `${value.toFixed(3)} ثانیه`;

export default function EvaluationPage() {
  const [leakage, setLeakage] = useState<LeakageData | null>(null);
  const [evaluation, setEvaluation] = useState<EvaluationData | null>(null);

  const [leakageLoading, setLeakageLoading] = useState(true);
  const [evaluationLoading, setEvaluationLoading] = useState(false);

  const [leakageError, setLeakageError] = useState("");
  const [evaluationError, setEvaluationError] = useState("");

  useEffect(() => {
    const fetchLeakage = async () => {
      try {
        setLeakageLoading(true);
        setLeakageError("");

        const response = await fetch(`${API_URL}/api/models/leakage-check`);

        if (!response.ok) {
          throw new Error("دریافت اطلاعات بررسی نشت داده ناموفق بود.");
        }

        const result: LeakageData = await response.json();
        setLeakage(result);
      } catch (err) {
        setLeakageError(
          err instanceof Error ? err.message : "ارتباط با سرور برقرار نشد.",
        );
      } finally {
        setLeakageLoading(false);
      }
    };

    fetchLeakage();
  }, []);

  const runEvaluation = async () => {
    try {
      setEvaluationLoading(true);
      setEvaluationError("");
      setEvaluation(null);

      const response = await fetch(`${API_URL}/api/models/grouped-evaluation`);

      if (!response.ok) {
        throw new Error("اجرای ارزیابی مدل‌ها با خطا مواجه شد.");
      }

      const result: EvaluationData = await response.json();
      setEvaluation(result);
    } catch (err) {
      setEvaluationError(
        err instanceof Error ? err.message : "اجرای ارزیابی ناموفق بود.",
      );
    } finally {
      setEvaluationLoading(false);
    }
  };

  const successfulResults =
    evaluation?.results.filter(
      (model) =>
        model.status === "success" &&
        model.rmse !== null &&
        Number.isFinite(model.rmse),
    ) ?? [];

  const bestModel =
    successfulResults.length > 0
      ? [...successfulResults].sort(
          (a, b) => (a.rmse ?? Infinity) - (b.rmse ?? Infinity),
        )[0]
      : null;

  return (
    <div className="space-y-7 pb-8" dir="rtl">
      <div>
        <div className="mb-2 flex items-center gap-2 text-primary-dark">
          <Activity size={23} />
          <span className="text-sm font-semibold">
            تحلیل عملکرد الگوریتم‌ها
          </span>
        </div>

        <h1 className="text-2xl font-bold text-text-primary md:text-3xl">
          ارزیابی مدل‌ها
        </h1>

        <p className="mt-3 max-w-3xl text-sm leading-7 text-text-secondary">
          در این بخش، عملکرد مدل‌های رگرسیون با استفاده از مجموعه آزمون مقایسه
          می‌شود. معیارهای خطا، ضریب تعیین و زمان اجرای هر مدل بررسی می‌شوند تا
          بتوان مناسب‌ترین الگوریتم را انتخاب کرد.
        </p>
      </div>

      <section className="rounded-2xl border border-border bg-white p-5 shadow-sm md:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-bg p-3 text-primary-dark">
              <BrainCircuit size={22} />
            </div>

            <div>
              <h2 className="font-bold text-text-primary">
                اجرای ارزیابی مدل‌ها
              </h2>
              <p className="mt-1 text-xs leading-6 text-text-secondary">
                آموزش و مقایسه ۸ مدل با استفاده از Group Split
              </p>
            </div>
          </div>

          <button
            onClick={runEvaluation}
            disabled={evaluationLoading}
            className="flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-text-primary transition-all duration-300 ease-out hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {evaluationLoading ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                در حال ارزیابی...
              </>
            ) : (
              <>
                <Play size={18} />
                {evaluation ? "اجرای مجدد ارزیابی" : "شروع ارزیابی"}
              </>
            )}
          </button>
        </div>

        {evaluationLoading && (
          <div className="mt-5 rounded-xl bg-purple-bg p-4">
            <div className="flex items-center gap-3">
              <LoaderCircle
                size={20}
                className="animate-spin text-primary-dark"
              />
              <div>
                <p className="text-sm font-semibold text-text-primary">
                  مدل‌ها در حال آموزش و ارزیابی هستند
                </p>
                <p className="mt-1 text-xs leading-6 text-text-secondary">
                  این فرایند ممکن است حدود یک دقیقه یا بیشتر طول بکشد.
                </p>
              </div>
            </div>
          </div>
        )}

        {evaluationError && (
          <div className="mt-5 flex items-center gap-2 rounded-xl bg-red-bg p-4 text-sm text-red">
            <CircleAlert size={19} />
            {evaluationError}
          </div>
        )}
      </section>

      {evaluation && (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              icon={Database}
              title="تعداد نمونه‌های آزمون"
              value={formatNumber(evaluation.test_samples)}
              description="Test Samples"
            />

            <SummaryCard
              icon={BrainCircuit}
              title="مدل‌های موفق"
              value={`${evaluation.successful_models} از ${evaluation.models_count}`}
              description="Successfully Evaluated"
            />

            <SummaryCard
              icon={Clock3}
              title="زمان کل ارزیابی"
              value={formatTime(evaluation.total_time)}
              description="Total Execution Time"
              compact
            />

            <SummaryCard
              icon={Target}
              title="تعداد ویژگی‌ها"
              value={formatNumber(evaluation.feature_count)}
              description="Input Features"
            />
          </section>

          {bestModel && (
            <section className="rounded-2xl border border-border bg-white p-5 shadow-sm md:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-green-bg p-3 text-text-primary">
                  <ShieldCheck size={22} />
                </div>

                <div>
                  <h2 className="font-bold text-text-primary">
                    بهترین مدل بر اساس RMSE
                  </h2>
                  <p className="mt-1 text-xs text-text-secondary">
                    مدلی با کمترین ریشه میانگین مربعات خطا
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl bg-green-bg p-4 sm:col-span-3">
                  <p className="text-xs text-text-secondary">نام الگوریتم</p>
                  <p className="mt-2 text-xl font-bold text-text-primary">
                    {bestModel.name}
                  </p>
                </div>

                <MetricBox title="MAE" value={formatDecimal(bestModel.mae)} />
                <MetricBox title="RMSE" value={formatDecimal(bestModel.rmse)} />
                <MetricBox title="R²" value={formatDecimal(bestModel.r2)} />
              </div>
            </section>
          )}

          <section className="rounded-2xl border border-border bg-white p-5 shadow-sm md:p-6">
            <div className="mb-5">
              <h2 className="font-bold text-text-primary">
                اطلاعات اجرای ارزیابی
              </h2>
              <p className="mt-1 text-xs leading-6 text-text-secondary">
                مشخصات تقسیم‌بندی داده‌ها و مجموعه‌های استفاده‌شده
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <InfoItem
                title="روش تقسیم‌بندی"
                value={evaluation.split_method}
              />
              <InfoItem
                title="تعداد کل نمونه‌ها"
                value={formatNumber(evaluation.dataset_samples)}
              />
              <InfoItem
                title="نمونه‌های آموزش"
                value={formatNumber(evaluation.train_samples)}
              />
              <InfoItem
                title="نمونه‌های آزمون"
                value={formatNumber(evaluation.test_samples)}
              />
              <InfoItem
                title="پیکربندی‌های آموزش"
                value={formatNumber(evaluation.train_configurations)}
              />
              <InfoItem
                title="پیکربندی‌های آزمون"
                value={formatNumber(evaluation.test_configurations)}
              />
              <InfoItem title="متغیر هدف" value={evaluation.target_name} />
              <InfoItem
                title="واحد اندازه‌گیری"
                value={evaluation.target_unit}
              />
            </div>
          </section>

          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-text-primary">
                مقایسه عملکرد مدل‌ها
              </h2>
              <p className="mt-2 text-sm text-text-secondary">
                مقایسه معیارهای خطا، دقت و زمان اجرای الگوریتم‌ها
              </p>
            </div>

            <div className="hidden overflow-hidden rounded-2xl border border-border bg-white shadow-sm md:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-262.5 text-right">
                  <thead className="bg-background">
                    <tr className="text-xs text-text-secondary">
                      <th className="px-4 py-4">مدل</th>
                      <th className="px-4 py-4">وضعیت</th>
                      <th className="px-4 py-4">MAE</th>
                      <th className="px-4 py-4">RMSE</th>
                      <th className="px-4 py-4">R²</th>
                      <th className="px-4 py-4">زمان آموزش</th>
                      <th className="px-4 py-4">زمان پیش‌بینی</th>
                    </tr>
                  </thead>

                  <tbody>
                    {evaluation.results.map((model) => (
                      <tr
                        key={model.name}
                        className="border-t border-border transition hover:bg-background/60"
                      >
                        <td className="px-4 py-4 text-sm font-semibold text-text-primary">
                          {model.name}
                        </td>

                        <td className="px-4 py-4">
                          <StatusLabel status={model.status} />
                        </td>

                        <td className="px-4 py-4 text-sm" dir="ltr">
                          {formatDecimal(model.mae)}
                        </td>

                        <td className="px-4 py-4 text-sm" dir="ltr">
                          {formatDecimal(model.rmse)}
                        </td>

                        <td className="px-4 py-4 text-sm" dir="ltr">
                          {formatDecimal(model.r2)}
                        </td>

                        <td className="px-4 py-4 text-sm" dir="ltr">
                          {formatTime(model.training_time)}
                        </td>

                        <td className="px-4 py-4 text-sm" dir="ltr">
                          {formatTime(model.prediction_time)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:hidden">
              {evaluation.results.map((model, index) => (
                <div
                  key={model.name}
                  className="rounded-2xl border border-border bg-white p-4 shadow-sm"
                >
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-text-muted">مدل {index + 1}</p>
                      <h3 className="mt-1 text-sm font-bold text-text-primary">
                        {model.name}
                      </h3>
                    </div>

                    <StatusLabel status={model.status} />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <MetricBox title="MAE" value={formatDecimal(model.mae)} />
                    <MetricBox title="RMSE" value={formatDecimal(model.rmse)} />
                    <MetricBox title="R²" value={formatDecimal(model.r2)} />
                    <MetricBox
                      title="زمان آموزش"
                      value={formatTime(model.training_time)}
                    />
                    <div className="col-span-2">
                      <MetricBox
                        title="زمان پیش‌بینی"
                        value={formatTime(model.prediction_time)}
                      />
                    </div>
                  </div>

                  {model.error && (
                    <p className="mt-3 rounded-lg bg-red-bg p-3 text-xs leading-6 text-red">
                      {model.error}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-text-primary">
            بررسی نشت اطلاعات
          </h2>
          <p className="mt-2 text-sm leading-7 text-text-secondary">
            بررسی می‌کنیم که آیا پیکربندی‌های یکسان در مجموعه آموزش و آزمون قرار
            گرفته‌اند یا خیر.
          </p>
        </div>

        {leakageLoading ? (
          <div className="flex items-center justify-center gap-3 rounded-2xl border border-border bg-white p-8">
            <LoaderCircle
              size={22}
              className="animate-spin text-primary-dark"
            />
            <span className="text-sm text-text-secondary">
              در حال بررسی داده‌ها...
            </span>
          </div>
        ) : leakageError ? (
          <div className="flex items-center gap-2 rounded-2xl bg-red-bg p-4 text-sm text-red">
            <CircleAlert size={19} />
            {leakageError}
          </div>
        ) : leakage ? (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <SummaryCard
                icon={Database}
                title="پیکربندی‌های یکتا"
                value={formatNumber(leakage.unique_configurations)}
                description="Unique Configurations"
              />

              <SummaryCard
                icon={Target}
                title="ردیف‌های تکراری"
                value={formatNumber(leakage.duplicate_rows)}
                description="Duplicate Rows"
              />

              <SummaryCard
                icon={ShieldCheck}
                title="هم‌پوشانی تقسیم تصادفی"
                value={formatNumber(
                  leakage.random_split.overlapping_configurations,
                )}
                description="Overlapping Configurations"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <SplitCard
                title="تقسیم‌بندی تصادفی"
                trainSamples={leakage.random_split.train_samples}
                testSamples={leakage.random_split.test_samples}
                overlap={leakage.random_split.overlapping_configurations}
              />

              <SplitCard
                title="تقسیم‌بندی گروهی"
                trainSamples={leakage.group_split.train_samples}
                testSamples={leakage.group_split.test_samples}
                overlap={leakage.group_split.overlapping_configurations}
              />
            </div>

            <div
              className={`rounded-2xl border p-5 ${
                leakage.random_split.overlapping_configurations === 0 &&
                leakage.group_split.overlapping_configurations === 0 &&
                leakage.duplicate_rows === 0
                  ? "border-border bg-green-bg"
                  : "border-border bg-yellow-bg"
              }`}
            >
              <div className="flex items-center gap-3">
                {leakage.random_split.overlapping_configurations === 0 &&
                leakage.group_split.overlapping_configurations === 0 &&
                leakage.duplicate_rows === 0 ? (
                  <CheckCircle2 size={22} className="text-text-primary" />
                ) : (
                  <CircleAlert size={22} className="text-orange" />
                )}

                <h3 className="font-bold text-text-primary">نتیجه بررسی</h3>
              </div>

              <p className="mt-3 text-sm leading-7 text-text-secondary">
                {leakage.random_split.overlapping_configurations === 0 &&
                leakage.group_split.overlapping_configurations === 0 &&
                leakage.duplicate_rows === 0
                  ? "در بررسی انجام‌شده، ردیف تکراری و پیکربندی مشترکی بین مجموعه آموزش و آزمون مشاهده نشده است. بنابراین شواهدی از نشت اطلاعات ناشی از تکرار پیکربندی‌ها در این تقسیم‌بندی وجود ندارد."
                  : "در بررسی انجام‌شده، مواردی از تکرار یا هم‌پوشانی پیکربندی‌ها مشاهده شده است. لازم است نحوه تقسیم‌بندی داده‌ها با دقت بیشتری بررسی شود."}
              </p>

              <p className="mt-3 text-xs leading-6 text-text-secondary">
                این بررسی فقط نشت اطلاعات ناشی از تکرار پیکربندی‌ها را ارزیابی
                می‌کند و به‌تنهایی نبود تمام انواع نشت اطلاعات را اثبات نمی‌کند.
              </p>
            </div>
          </>
        ) : null}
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

function InfoItem({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-xl bg-background p-4">
      <p className="text-xs text-text-secondary">{title}</p>
      <p className="mt-2 wrap-break-word text-sm font-bold text-text-primary">
        {value}
      </p>
    </div>
  );
}

function StatusLabel({ status }: { status: string }) {
  return status === "success" ? (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-green-bg px-2.5 py-1.5 text-xs font-medium text-text-primary">
      <CheckCircle2 size={15} />
      موفق
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-red-bg px-2.5 py-1.5 text-xs font-medium text-red">
      <XCircle size={15} />
      ناموفق
    </span>
  );
}

function SplitCard({
  title,
  trainSamples,
  testSamples,
  overlap,
}: {
  title: string;
  trainSamples: number;
  testSamples: number;
  overlap: number;
}) {
  return (
    <div className="rounded-2xl border border-border bg-white p-5 shadow-sm">
      <h3 className="mb-4 font-bold text-text-primary">{title}</h3>

      <div className="grid grid-cols-2 gap-3">
        <MetricBox title="نمونه‌های آموزش" value={formatNumber(trainSamples)} />
        <MetricBox title="نمونه‌های آزمون" value={formatNumber(testSamples)} />
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
        <span className="text-sm text-text-secondary">پیکربندی‌های مشترک</span>
        <span className="text-sm font-bold text-text-primary" dir="ltr">
          {formatNumber(overlap)}
        </span>
      </div>
    </div>
  );
}
