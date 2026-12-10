"use client";

import { useEffect, useState } from "react";
import {
  BrainCircuit,
  Database,
  Layers3,
  ChartNoAxesCombined,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  Cpu,
  GitBranch,
  Network,
  TreeDeciduous,
  Combine,
  Scale,
} from "lucide-react";

interface Model {
  name: string;
  category: string;
  description: string;
  scaling: boolean;
}

interface ModelSetup {
  dataset_samples: number;
  feature_count: number;
  target_name: string;
  train_test_ratio: {
    train: number;
    test: number;
  };
  train_samples: number;
  test_samples: number;
  models_count: number;
  models: Model[];
}

const API_URL = "http://127.0.0.1:8000";

const modelIcons: Record<string, typeof BrainCircuit> = {
  "Linear Regression": ChartNoAxesCombined,
  "Ridge Regression": Scale,
  "Lasso Regression": Scale,
  "Decision Tree": TreeDeciduous,
  "Random Forest": Combine,
  "Gradient Boosting": GitBranch,
  "KNN Regression": Network,
  "Linear SVR": BrainCircuit,
};

const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-US").format(value);

export default function ModelsPage() {
  const [data, setData] = useState<ModelSetup | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchModels = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/models/setup`);

        if (!response.ok) {
          throw new Error("دریافت اطلاعات مدل‌ها با خطا مواجه شد.");
        }

        const result: ModelSetup = await response.json();
        setData(result);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "ارتباط با سرور برقرار نشد.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchModels();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <LoaderCircle className="h-9 w-9 animate-spin text-primary" />
        <p className="text-sm text-text-secondary">
          در حال دریافت اطلاعات مدل‌ها...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-white p-6 text-center">
        <XCircle className="h-10 w-10 text-red" />
        <p className="font-semibold text-text-primary">
          دریافت اطلاعات ناموفق بود
        </p>
        <p className="text-sm text-text-secondary">
          {error || "اطلاعاتی از سرور دریافت نشد."}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-text-primary transition hover:bg-primary-dark"
        >
          تلاش مجدد
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-8" dir="rtl">
      <div>
        <div className="mb-2 flex items-center gap-2 text-primary-dark">
          <BrainCircuit size={23} />
          <span className="text-sm font-semibold">مدل‌سازی و رگرسیون</span>
        </div>

        <h1 className="text-2xl font-bold text-text-primary md:text-3xl">
          مدل‌های یادگیری ماشین
        </h1>

        <p className="mt-3 max-w-3xl text-sm leading-7 text-text-secondary">
          در این بخش، الگوریتم‌های مختلف رگرسیون برای پیش‌بینی زمان اجرای عملیات
          ضرب ماتریسی روی GPU معرفی می‌شوند. هر مدل با استفاده از ویژگی‌های
          پیکربندی کرنل، زمان اجرای عملیات را پیش‌بینی می‌کند.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={Database}
          title="تعداد نمونه‌ها"
          value={formatNumber(data.dataset_samples)}
          description="نمونه موجود در دیتاست"
        />

        <SummaryCard
          icon={Layers3}
          title="تعداد ویژگی‌ها"
          value={formatNumber(data.feature_count)}
          description="ویژگی ورودی هر نمونه"
        />

        <SummaryCard
          icon={BrainCircuit}
          title="تعداد مدل‌ها"
          value={formatNumber(data.models_count)}
          description="الگوریتم رگرسیون"
        />

        <SummaryCard
          icon={ChartNoAxesCombined}
          title="متغیر هدف"
          value={data.target_name}
          description="زمان اجرای عملیات بر حسب ms"
          compact
        />
      </div>

      <section className="rounded-2xl border border-border bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-purple-bg p-3 text-primary-dark">
            <Database size={21} />
          </div>

          <div>
            <h2 className="font-bold text-text-primary">تقسیم‌بندی داده‌ها</h2>
            <p className="mt-1 text-xs text-text-secondary">
              تقسیم دیتاست به مجموعه آموزش و آزمون
            </p>
          </div>
        </div>

        <div className="mb-4 flex h-4 overflow-hidden rounded-full bg-background">
          <div
            className="bg-primary-light"
            style={{ width: `${data.train_test_ratio.train}%` }}
          />
          <div
            className="bg-primary-dark"
            style={{ width: `${data.train_test_ratio.test}%` }}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-purple-bg p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm text-text-secondary">
                داده‌های آموزش
              </span>
              <span className="text-sm font-bold text-primary-dark">
                {data.train_test_ratio.train}%
              </span>
            </div>
            <p className="text-xl font-bold text-text-primary">
              {formatNumber(data.train_samples)}
            </p>
            <p className="mt-1 text-xs text-text-muted">Training Set</p>
          </div>

          <div className="rounded-xl bg-blue-bg p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm text-text-secondary">
                داده‌های آزمون
              </span>
              <span className="text-sm font-bold text-text-primary">
                {data.train_test_ratio.test}%
              </span>
            </div>
            <p className="text-xl font-bold text-text-primary">
              {formatNumber(data.test_samples)}
            </p>
            <p className="mt-1 text-xs text-text-muted">Test Set</p>
          </div>
        </div>

        <p className="mt-4 text-xs leading-6 text-text-secondary">
          در این پروژه، ۸۰ درصد داده‌ها برای آموزش مدل‌ها و ۲۰ درصد برای ارزیابی
          عملکرد آن‌ها در نظر گرفته شده است.
        </p>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-text-primary">
              الگوریتم‌های مورد استفاده
            </h2>
            <p className="mt-2 text-sm text-text-secondary">
              معرفی {data.models_count} الگوریتم انتخاب‌شده برای مسئله رگرسیون
            </p>
          </div>

          <span className="w-fit rounded-lg bg-purple-bg px-3 py-2 text-xs font-semibold text-primary-dark">
            Regression Models
          </span>
        </div>

        <div className="hidden overflow-hidden rounded-2xl border border-border bg-white shadow-sm md:block">
          <div className="overflow-x-auto">
            <table className="w-full min-w-190 text-right">
              <thead className="bg-white">
                <tr className="text-sm text-text-secondary">
                  <th className="px-5 py-4 font-semibold">نام مدل</th>
                  <th className="px-5 py-4 font-semibold">دسته‌بندی</th>
                  <th className="px-5 py-4 font-semibold">توضیحات</th>
                  <th className="px-5 py-4 font-semibold">Scaling</th>
                </tr>
              </thead>

              <tbody>
                {data.models.map((model) => {
                  const Icon = modelIcons[model.name] || BrainCircuit;

                  return (
                    <tr
                      key={model.name}
                      className="border-t border-border transition hover:bg-background/60"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="rounded-lg bg-purple-bg p-2 text-primary-dark">
                            <Icon size={19} />
                          </div>
                          <span className="whitespace-nowrap text-sm font-semibold text-text-primary">
                            {model.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-lg bg-yellow-bg px-3 py-1.5 text-xs font-medium text-text-primary">
                          {model.category}
                        </span>
                      </td>

                      <td className="max-w-md px-5 py-4 text-sm leading-6 text-text-secondary">
                        {model.description}
                      </td>

                      <td className="px-5 py-4">
                        <ScalingStatus enabled={model.scaling} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:hidden">
          {data.models.map((model, index) => {
            const Icon = modelIcons[model.name] || BrainCircuit;

            return (
              <div
                key={model.name}
                className="rounded-2xl border border-border bg-white p-4 shadow-sm"
              >
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-bg text-primary-dark">
                    <Icon size={21} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-text-muted">مدل {index + 1}</p>
                    <h3 className="wrap-break-word text-sm font-bold text-text-primary">
                      {model.name}
                    </h3>
                  </div>
                </div>

                <div className="mb-3">
                  <span className="rounded-lg bg-yellow-bg px-3 py-1.5 text-xs font-medium text-text-primary">
                    {model.category}
                  </span>
                </div>

                <p className="text-sm leading-7 text-text-secondary">
                  {model.description}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                  <span className="text-xs text-text-secondary">
                    نیاز به Scaling
                  </span>
                  <ScalingStatus enabled={model.scaling} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-white p-5 shadow-sm md:p-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-xl bg-green-bg p-3 text-text-primary">
            <Cpu size={21} />
          </div>
          <h2 className="font-bold text-text-primary">
            نکته درباره پیش‌پردازش مدل‌ها
          </h2>
        </div>

        <p className="text-sm leading-8 text-text-secondary">
          برخی الگوریتم‌ها مانند Linear Regression، Ridge، Lasso، KNN و Linear
          SVR به مقیاس‌بندی ویژگی‌ها نیاز دارند. برای این مدل‌ها از
          StandardScaler استفاده می‌شود. مقیاس‌بندی داخل Pipeline قرار گرفته است
          تا پارامترهای آن فقط از داده‌های آموزش یاد گرفته شوند و اطلاعات مجموعه
          آزمون وارد فرایند آموزش نشود. مدل‌های درختی مانند Decision Tree و
          Random Forest به مقیاس‌بندی ویژگی‌ها نیاز ندارند.
        </p>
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
      <div className="mb-4 flex items-center justify-between">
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

function ScalingStatus({ enabled }: { enabled: boolean }) {
  return enabled ? (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-green-bg px-2.5 py-1.5 text-xs font-medium text-text-primary">
      <CheckCircle2 size={15} />
      نیاز دارد
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-red-bg px-2.5 py-1.5 text-xs font-medium text-red">
      <XCircle size={15} />
      نیاز ندارد
    </span>
  );
}
