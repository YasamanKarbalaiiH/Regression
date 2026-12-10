"use client";

import {
  Activity,
  AlertTriangle,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Database,
  ExternalLink,
  FileText,
  Layers3,
  Monitor,
  Target,
} from "lucide-react";

const projectFacts = [
  {
    icon: Database,
    title: "دیتاست واقعی",
    value: "SGEMM GPU Kernel Performance",
    description: "دریافت‌شده از مخزن معتبر UCI",
  },
  {
    icon: Layers3,
    title: "تعداد نمونه‌ها",
    value: "241,600",
    description: "ترکیب‌های آزمایش‌شده از پارامترهای Kernel",
  },
  {
    icon: Activity,
    title: "ویژگی‌های ورودی",
    value: "14",
    description: "پارامترهای قابل تنظیم Kernel",
  },
  {
    icon: Target,
    title: "متغیر هدف",
    value: "Runtime_mean",
    description: "میانگین چهار زمان اندازه‌گیری‌شده",
  },
];

const projectSteps = [
  {
    number: "01",
    title: "دریافت و شناخت داده‌ها",
    description:
      "استفاده از دیتاست واقعی SGEMM و بررسی ساختار داده‌ها، ویژگی‌های ورودی، مقادیر گمشده و متغیرهای خروجی.",
  },
  {
    number: "02",
    title: "تحلیل اکتشافی داده‌ها",
    description:
      "بررسی توزیع زمان اجرا، آمار توصیفی ویژگی‌ها و ارتباط میان پارامترهای ورودی و زمان اجرای Kernel.",
  },
  {
    number: "03",
    title: "آماده‌سازی داده‌ها",
    description:
      "ساخت متغیر هدف از میانگین چهار اجرای مستقل و آماده‌سازی ویژگی‌ها برای استفاده در الگوریتم‌های رگرسیون.",
  },
  {
    number: "04",
    title: "آموزش مدل‌های رگرسیون",
    description:
      "آموزش و مقایسه هشت الگوریتم خطی و غیرخطی با استفاده از داده‌های آموزشی.",
  },
  {
    number: "05",
    title: "ارزیابی و اعتبارسنجی",
    description:
      "بررسی عملکرد مدل‌ها با معیارهای MAE، RMSE و R² و مقایسه تقسیم تصادفی با تقسیم گروهی بر اساس تنظیمات Kernel.",
  },
  {
    number: "06",
    title: "پیش‌بینی زمان اجرا",
    description:
      "دریافت تنظیمات جدید از کاربر و تخمین میانگین زمان اجرای عملیات با مدل رگرسیون انتخاب‌شده.",
  },
];

const models = [
  {
    name: "Linear Regression",
    type: "خطی",
    description: "مدل پایه برای یادگیری روابط خطی",
  },
  {
    name: "Ridge Regression",
    type: "خطی",
    description: "رگرسیون خطی با منظم‌سازی L2",
  },
  {
    name: "Lasso Regression",
    type: "خطی",
    description: "رگرسیون خطی با منظم‌سازی L1",
  },
  {
    name: "Linear SVR",
    type: "خطی",
    description: "رگرسیون بردار پشتیبان با کرنل خطی",
  },
  {
    name: "Decision Tree",
    type: "غیرخطی",
    description: "یادگیری روابط غیرخطی با درخت تصمیم",
  },
  {
    name: "Random Forest",
    type: "غیرخطی",
    description: "ترکیب چندین درخت تصمیم",
  },
  {
    name: "Gradient Boosting",
    type: "غیرخطی",
    description: "ترکیب تدریجی مدل‌های درختی",
  },
  {
    name: "KNN Regression",
    type: "غیرخطی",
    description: "پیش‌بینی بر اساس نمونه‌های مشابه",
  },
];

const limitations = [
  {
    title: "وابستگی به سخت‌افزار",
    description:
      "داده‌های دیتاست با یک سیستم سخت‌افزاری مشخص، شامل پردازنده گرافیکی NVIDIA GeForce GTX 680، جمع‌آوری شده‌اند. بنابراین عملکرد مدل روی GPUهای دیگر تضمین‌شده نیست.",
  },
  {
    title: "محدودیت ابعاد ماتریس",
    description:
      "آزمایش‌های دیتاست مربوط به عملیات ضرب ماتریس‌های 2048 × 2048 هستند و نتایج لزوماً به ابعاد دیگر ماتریس قابل تعمیم نیستند.",
  },
  {
    title: "محدودیت دامنه داده‌ها",
    description:
      "مدل‌ها از ترکیب‌های پارامتری موجود در داده‌های آموزشی الگو می‌گیرند. پیش‌بینی برای تنظیمات خارج از دامنه مقادیر مشاهده‌شده قابل اتکا نیست.",
  },
  {
    title: "ماهیت پیش‌بینی",
    description:
      "خروجی مدل یک تخمین آماری از زمان اجرا بر حسب میلی‌ثانیه است و اندازه‌گیری مستقیم یا اجرای واقعی Kernel روی GPU محسوب نمی‌شود.",
  },
  {
    title: "محدودیت محیط آزمایش",
    description:
      "شرایط نرم‌افزاری و سخت‌افزاری ثبت‌شده در دیتاست با سیستم‌های امروزی ممکن است متفاوت باشد؛ این تفاوت می‌تواند بر زمان اجرای واقعی تأثیر بگذارد.",
  },
];

const references = [
  {
    number: "01",
    title: "SGEMM GPU Kernel Performance",
    organization: "UCI Machine Learning Repository",
    description:
      "منبع اصلی دیتاست مورد استفاده در پروژه، شامل داده‌های اندازه‌گیری‌شده عملکرد Kernel ضرب ماتریس روی GPU.",
    link: "https://archive.ics.uci.edu/dataset/440/sgemm+gpu+kernel+performance",
    linkText: "مشاهده دیتاست",
  },
  {
    number: "02",
    title: "Scikit-learn",
    organization: "Machine Learning in Python",
    description:
      "مستندات کتابخانه مورد استفاده برای پیاده‌سازی الگوریتم‌های رگرسیون، Pipeline، پیش‌پردازش و ارزیابی مدل‌ها.",
    link: "https://scikit-learn.org/stable/",
    linkText: "مشاهده مستندات",
  },
  {
    number: "03",
    title: "Pandas",
    organization: "Python Data Analysis Library",
    description:
      "مستندات کتابخانه مورد استفاده برای بارگذاری، پردازش و تحلیل داده‌ها.",
    link: "https://pandas.pydata.org/docs/",
    linkText: "مشاهده مستندات",
  },
  {
    number: "04",
    title: "NumPy",
    organization: "Scientific Computing in Python",
    description:
      "مستندات کتابخانه مورد استفاده برای محاسبات عددی و عملیات آرایه‌ای.",
    link: "https://numpy.org/doc/",
    linkText: "مشاهده مستندات",
  },
];

function SectionHeading({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: typeof Database;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-6 flex items-start gap-3">
      <div className="rounded-xl bg-purple-bg p-3 text-primary-dark">
        <Icon size={21} />
      </div>

      <div>
        <h2 className="font-bold text-text-primary">{title}</h2>
        <p className="mt-1 text-xs leading-6 text-text-secondary">{subtitle}</p>
      </div>
    </div>
  );
}

export default function AboutPage() {
  return (
    <div className="space-y-7 pb-8" dir="rtl">
      {/* Page Header */}
      <section>
        <div className="mb-2 flex items-center gap-2 text-primary-dark">
          <BookOpen size={23} />
          <span className="text-sm font-semibold">شناخت پروژه</span>
        </div>

        <h1 className="text-2xl font-bold text-text-primary md:text-3xl">
          درباره پروژه
        </h1>

        <p className="mt-3 max-w-3xl text-sm leading-8 text-text-secondary">
          در این صفحه با هدف، مسئله، روش پیاده‌سازی، محدودیت‌ها و منابع علمی
          پروژه پیش‌بینی زمان اجرای محاسبات روی پردازنده گرافیکی آشنا می‌شوید.
        </p>
      </section>

      {/* Project Introduction */}
      <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
        <div className="bg-purple-bg p-5 md:p-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold text-primary-dark">
                GPU KERNEL PERFORMANCE
              </span>

              <h2 className="mt-3 text-xl font-bold text-text-primary md:text-2xl">
                پیش‌بینی زمان اجرای محاسبات روی GPU
              </h2>
            </div>

            <div className="rounded-2xl bg-white p-4 text-primary-dark">
              <BrainCircuit size={34} />
            </div>
          </div>
        </div>

        <div className="space-y-5 p-5 md:p-7">
          <div>
            <h3 className="mb-2 text-sm font-bold text-text-primary">
              مسئله چیست؟
            </h3>

            <p className="text-sm leading-8 text-text-secondary">
              اجرای عملیات ضرب ماتریس‌ها روی پردازنده گرافیکی به پارامترهای
              مختلفی از Kernel وابسته است. تغییر این پارامترها می‌تواند باعث
              تغییر قابل توجه زمان اجرا شود. مسئله اصلی این پروژه، یادگیری رابطه
              میان تنظیمات Kernel و زمان اجرای آن با استفاده از روش‌های رگرسیون
              است.
            </p>
          </div>

          <div className="border-t border-border pt-5">
            <h3 className="mb-2 text-sm font-bold text-text-primary">
              هدف پروژه
            </h3>

            <p className="text-sm leading-8 text-text-secondary">
              هدف، ساخت مدل‌هایی است که با دریافت ۱۴ پارامتر ورودی، میانگین زمان
              اجرای عملیات ضرب ماتریس را تخمین بزنند. سپس عملکرد چند الگوریتم
              رگرسیون خطی و غیرخطی با یکدیگر مقایسه می‌شود تا مدل مناسب‌تر برای
              این مسئله مشخص شود.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-background p-4">
            <div className="flex items-start gap-3">
              <Target size={20} className="mt-1 shrink-0 text-primary-dark" />
              <div>
                <p className="text-sm font-bold text-text-primary">
                  مسئله یادگیری ماشین
                </p>
                <p className="mt-1 text-xs leading-7 text-text-secondary">
                  یادگیری نظارت‌شده از نوع رگرسیون (Supervised Regression) با
                  هدف پیش‌بینی متغیر پیوسته زمان اجرا بر حسب میلی‌ثانیه.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Project Facts */}
      <section>
        <SectionHeading
          icon={Database}
          title="مشخصات کلی پروژه"
          subtitle="اطلاعات اصلی داده‌ها و مسئله مورد بررسی"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {projectFacts.map((fact) => {
            const Icon = fact.icon;

            return (
              <div
                key={fact.title}
                className="rounded-2xl border border-border bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm text-text-secondary">
                    {fact.title}
                  </span>

                  <div className="rounded-xl bg-purple-bg p-2.5 text-primary-dark">
                    <Icon size={20} />
                  </div>
                </div>

                <p
                  className="wrap-break-word text-lg font-bold text-text-primary"
                  dir="ltr"
                >
                  {fact.value}
                </p>

                <p className="mt-2 text-xs leading-6 text-text-muted">
                  {fact.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Dataset Details */}
      <section className="rounded-2xl border border-border bg-white p-5 shadow-sm md:p-6">
        <SectionHeading
          icon={Cpu}
          title="معرفی دیتاست"
          subtitle="ساختار داده‌های مورد استفاده برای آموزش و ارزیابی مدل‌ها"
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-background p-4">
            <p className="text-xs text-text-secondary">نام دیتاست</p>
            <p className="mt-2 text-sm font-bold text-text-primary" dir="ltr">
              SGEMM GPU Kernel Performance
            </p>
          </div>

          <div className="rounded-xl bg-background p-4">
            <p className="text-xs text-text-secondary">منبع داده</p>
            <p className="mt-2 text-sm font-bold text-text-primary">
              UCI Machine Learning Repository
            </p>
          </div>

          <div className="rounded-xl bg-background p-4">
            <p className="text-xs text-text-secondary">عملیات مورد بررسی</p>
            <p className="mt-2 text-sm font-bold text-text-primary">
              ضرب ماتریس‌ها با Kernel از نوع SGEMM
            </p>
          </div>

          <div className="rounded-xl bg-background p-4">
            <p className="text-xs text-text-secondary">ابعاد ماتریس</p>
            <p className="mt-2 text-sm font-bold text-text-primary" dir="ltr">
              2048 × 2048
            </p>
          </div>
        </div>

        <div className="mt-5">
          <h3 className="mb-3 text-sm font-bold text-text-primary">
            ساختار متغیرها
          </h3>

          {/* نمایش جدولی در دسکتاپ */}
          <div className="hidden overflow-hidden rounded-xl border border-border md:block">
            <div className="grid grid-cols-2 bg-background p-3 text-xs font-bold text-text-secondary">
              <span>نوع متغیر</span>
              <span>تعداد</span>
            </div>

            <div className="grid grid-cols-2 border-t border-border p-3 text-sm">
              <span className="text-text-secondary">ویژگی‌های ورودی</span>
              <span className="font-bold text-text-primary">۱۴</span>
            </div>

            <div className="grid grid-cols-2 border-t border-border p-3 text-sm">
              <span className="text-text-secondary">
                اندازه‌گیری‌های زمان اجرا
              </span>
              <span className="font-bold text-text-primary">۴</span>
            </div>

            <div className="grid grid-cols-2 border-t border-border p-3 text-sm">
              <span className="text-text-secondary">تعداد ستون‌های اصلی</span>
              <span className="font-bold text-text-primary">۱۸</span>
            </div>

            <div className="grid grid-cols-2 border-t border-border p-3 text-sm">
              <span className="text-text-secondary">متغیر هدف نهایی</span>
              <span className="font-bold text-text-primary" dir="ltr">
                Runtime_mean
              </span>
            </div>
          </div>

          {/* نمایش کارتی در موبایل */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-4">
              <span className="text-sm text-text-secondary">
                ویژگی‌های ورودی
              </span>
              <span className="text-sm font-bold text-text-primary">۱۴</span>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-4">
              <span className="text-sm text-text-secondary">
                اندازه‌گیری‌های زمان اجرا
              </span>
              <span className="text-sm font-bold text-text-primary">۴</span>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-4">
              <span className="text-sm text-text-secondary">
                تعداد ستون‌های اصلی
              </span>
              <span className="text-sm font-bold text-text-primary">۱۸</span>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-4">
              <span className="text-sm text-text-secondary">
                متغیر هدف نهایی
              </span>
              <span className="text-sm font-bold text-text-primary" dir="ltr">
                Runtime_mean
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-border bg-purple-bg p-4">
          <div className="flex items-start gap-3">
            <Activity size={20} className="mt-1 shrink-0 text-primary-dark" />

            <p className="text-xs leading-7 text-text-secondary">
              چهار ستون Run1، Run2، Run3 و Run4 شامل زمان اجرای اندازه‌گیری‌شده
              در چهار اجرای مستقل هستند. در این پروژه میانگین این چهار مقدار
              به‌عنوان متغیر هدف با نام Runtime_mean ساخته شده است.
            </p>
          </div>
        </div>
      </section>

      {/* Methodology */}
      <section className="rounded-2xl border border-border bg-white p-5 shadow-sm md:p-6">
        <SectionHeading
          icon={Layers3}
          title="مراحل انجام پروژه"
          subtitle="مراحل اصلی از دریافت داده تا استفاده از مدل برای پیش‌بینی"
        />

        <div className="space-y-4">
          {projectSteps.map((step, index) => (
            <div key={step.number} className="relative flex gap-4">
              <div className="flex flex-col items-center">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-purple-bg text-sm font-bold text-primary-dark">
                  {step.number}
                </div>

                {index !== projectSteps.length - 1 && (
                  <div className="mt-2 h-full min-h-8 w-px bg-border" />
                )}
              </div>

              <div className="pb-4">
                <h3 className="text-sm font-bold text-text-primary">
                  {step.title}
                </h3>

                <p className="mt-2 text-xs leading-7 text-text-secondary">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Models */}
      <section className="rounded-2xl border border-border bg-white p-5 shadow-sm md:p-6">
        <SectionHeading
          icon={BrainCircuit}
          title="الگوریتم‌های رگرسیون"
          subtitle="هشت الگوریتم خطی و غیرخطی استفاده‌شده برای مقایسه عملکرد"
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {models.map((model) => (
            <div
              key={model.name}
              className="rounded-xl border border-border bg-white p-4 transition-all duration-300 hover:border-primary hover:shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-text-primary" dir="ltr">
                  {model.name}
                </h3>

                <span className="rounded-lg bg-purple-bg px-2.5 py-1 text-[11px] font-semibold text-primary-dark">
                  {model.type}
                </span>
              </div>

              <p className="mt-3 text-xs leading-6 text-text-secondary">
                {model.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-5 rounded-xl bg-background p-4">
          <h3 className="text-sm font-bold text-text-primary">
            معیارهای ارزیابی
          </h3>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <p className="text-sm font-bold text-primary-dark" dir="ltr">
                MAE
              </p>
              <p className="mt-1 text-xs leading-6 text-text-secondary">
                میانگین قدر مطلق خطاهای پیش‌بینی
              </p>
            </div>

            <div>
              <p className="text-sm font-bold text-primary-dark" dir="ltr">
                RMSE
              </p>
              <p className="mt-1 text-xs leading-6 text-text-secondary">
                ریشه میانگین مربعات خطا
              </p>
            </div>

            <div>
              <p className="text-sm font-bold text-primary-dark" dir="ltr">
                R²
              </p>
              <p className="mt-1 text-xs leading-6 text-text-secondary">
                ضریب تعیین و میزان تبیین تغییرات متغیر هدف
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Limitations */}
      <section className="rounded-2xl border border-border bg-white p-5 shadow-sm md:p-6">
        <SectionHeading
          icon={AlertTriangle}
          title="محدودیت‌های پروژه"
          subtitle="مواردی که هنگام تفسیر نتایج و استفاده از مدل باید در نظر گرفته شوند"
        />

        <div className="space-y-3">
          {limitations.map((item) => (
            <div
              key={item.title}
              className="flex gap-3 rounded-xl border border-border bg-white p-4"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <AlertTriangle size={17} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-text-primary">
                  {item.title}
                </h3>

                <p className="mt-2 text-xs leading-7 text-text-secondary">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 rounded-xl border border-border bg-background p-4">
          <div className="flex items-start gap-3">
            <Monitor size={19} className="mt-1 shrink-0 text-primary-dark" />
            <p className="text-xs leading-7 text-text-secondary">
              بنابراین نتایج این پروژه باید در محدوده داده‌ها و شرایط آزمایش
              اصلی تفسیر شوند. برای استفاده عملی روی سخت‌افزار دیگر، جمع‌آوری
              داده‌های جدید و ارزیابی مجدد مدل ضروری است.
            </p>
          </div>
        </div>
      </section>

      {/* References */}
      <section className="rounded-2xl border border-border bg-white p-5 shadow-sm md:p-6">
        <SectionHeading
          icon={FileText}
          title="منابع و مراجع"
          subtitle="منابع داده و مستندات فنی مورد استفاده در پیاده‌سازی پروژه"
        />

        <div className="space-y-3">
          {references.map((reference) => (
            <div
              key={reference.number}
              className="flex flex-col gap-4 rounded-xl border border-border p-4 transition-all duration-300 hover:border-primary sm:flex-row sm:items-start"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-purple-bg text-sm font-bold text-primary-dark">
                {reference.number}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-text-primary" dir="ltr">
                  {reference.title}
                </h3>

                <p className="mt-1 text-xs font-medium text-primary-dark">
                  {reference.organization}
                </p>

                <p className="mt-2 text-xs leading-7 text-text-secondary">
                  {reference.description}
                </p>

                <a
                  href={reference.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-primary-dark transition hover:underline"
                >
                  {reference.linkText}
                  <ExternalLink size={14} />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Final Note */}
      <section className="rounded-2xl border border-border bg-purple-bg p-5 md:p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 size={22} className="mt-1 shrink-0 text-primary-dark" />

          <div>
            <h2 className="font-bold text-text-primary">جمع‌بندی پروژه</h2>

            <p className="mt-2 text-sm leading-8 text-text-secondary">
              این پروژه با هدف بررسی کاربرد الگوریتم‌های رگرسیون در پیش‌بینی
              عملکرد محاسبات GPU طراحی شده است. با استفاده از داده‌های واقعی،
              چندین مدل خطی و غیرخطی آموزش داده می‌شوند و عملکرد آن‌ها با
              معیارهای استاندارد ارزیابی و مقایسه می‌شود. نتیجه نهایی، یک سامانه
              تعاملی برای تخمین زمان اجرای Kernel بر اساس پارامترهای انتخاب‌شده
              است.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
