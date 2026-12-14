"use client";
//transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg
import { useEffect, useState } from "react";
import { Database, Layers3, Clock3, Target, Cpu } from "lucide-react";
import Link from "next/link";

interface OverviewData {
  project_title: string;
  project_description: string;
  dataset_name: string;
  dataset_source: string;
  total_samples: number;
  input_features: number;
  original_output_columns: number;
  target_name: string;
  target_unit: string;
  missing_values: number;
  matrix_size: string;
  regression_type: string;
}

export default function DashboardPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchOverview() {
      try {
        const response = await fetch("http://127.0.0.1:8000/api/overview");

        if (!response.ok) {
          throw new Error("دریافت اطلاعات با خطا مواجه شد.");
        }

        const result = await response.json();
        setData(result);
      } catch {
        setError("ارتباط با سرور پایتون برقرار نشد.");
      } finally {
        setLoading(false);
      }
    }

    fetchOverview();
  }, []);

  if (loading) {
    return <div className="p-8">در حال دریافت اطلاعات...</div>;
  }

  if (error || !data) {
    return <div className="p-8 text-red">{error}</div>;
  }

  const statistics = [
    {
      title: "تعداد نمونه‌ها",
      value: data.total_samples.toLocaleString("en-US"),
      icon: Database,
    },
    {
      title: "متغیرهای ورودی",
      value: data.input_features,
      icon: Layers3,
    },
    {
      title: "ستون‌های خروجی اولیه",
      value: data.original_output_columns,
      icon: Clock3,
    },
    {
      title: "مقادیر گمشده",
      value: data.missing_values,
      icon: Target,
    },
  ];

  return (
    <div className="space-y-8 animate-page-enter" dir="rtl">
      <section>
        <div className="flex justify-between items-center">
          <p className="text-sm text-text-secondary mb-2">داشبورد پروژه</p>
          <Link
            href="/"
            className="transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg inline-block rounded-xl bg-primary px-8 py-3 text-black hover:bg-primary-dark mb-5"
          >
            برگشت به خانه
          </Link>
        </div>

        <h1 className="text-2xl font-bold text-text-primary">
          {data.project_title}
        </h1>

        <p className="mt-3 text-text-secondary leading-8">
          {data.project_description}
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="bg-white border border-border rounded-2xl p-5 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-text-secondary">
                  {item.title}
                </span>

                <Icon size={22} className="text-primary-dark" />
              </div>

              <p className="mt-4 text-2xl font-bold text-text-primary">
                {item.value}
              </p>
            </div>
          );
        })}
      </section>

      <section className="bg-white border border-border rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <Cpu className="text-primary-dark" size={24} />
          <h2 className="font-bold text-lg">مشخصات مسئله</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <p className="text-sm text-text-secondary">دیتاست</p>
            <p className="font-semibold mt-1">{data.dataset_name}</p>
          </div>

          <div>
            <p className="text-sm text-text-secondary">منبع داده</p>
            <p className="font-semibold mt-1">{data.dataset_source}</p>
          </div>

          <div>
            <p className="text-sm text-text-secondary">ابعاد ماتریس</p>
            <p className="font-semibold mt-1">{data.matrix_size}</p>
          </div>

          <div>
            <p className="text-sm text-text-secondary">نوع مسئله</p>
            <p className="font-semibold mt-1">{data.regression_type}</p>
          </div>

          <div>
            <p className="text-sm text-text-secondary">متغیر هدف</p>
            <p className="font-semibold mt-1">
              {data.target_name} ({data.target_unit})
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
