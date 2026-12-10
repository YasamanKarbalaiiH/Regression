"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Database,
  ChartScatter,
  SlidersHorizontal,
  BrainCircuit,
  ChartNoAxesCombined,
  Target,
  Info,
  Menu,
  X,
  ChevronLeft,
} from "lucide-react";

const menuItems = [
  {
    title: "نمای کلی",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "معرفی دیتاست",
    href: "/dashboard/dataset",
    icon: Database,
  },
  {
    title: "تحلیل اکتشافی داده‌ها",
    href: "/dashboard/eda",
    icon: ChartScatter,
  },
  {
    title: "پیش‌پردازش داده‌ها",
    href: "/dashboard/preprocessing",
    icon: SlidersHorizontal,
  },
  {
    title: "مدل‌های رگرسیون",
    href: "/dashboard/models",
    icon: BrainCircuit,
  },
  {
    title: "ارزیابی مدل‌ها",
    href: "/dashboard/evaluation",
    icon: ChartNoAxesCombined,
  },
  {
    title: "پیش‌بینی زمان اجرا",
    href: "/dashboard/prediction",
    icon: Target,
  },
  {
    title: "درباره",
    href: "/dashboard/about",
    icon: Info,
  },
];

type DashboardLayoutProps = {
  children: ReactNode;
};

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsOpen(false);
  }, [pathname]);

  return (
    <div dir="rtl" className="min-h-screen bg-background">
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px] lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 right-0 z-50
          flex h-screen w-72 flex-col
          border-l border-border bg-white
          shadow-sm
          transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "translate-x-full"}
          lg:translate-x-0
        `}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center ">
              <video
                src="/videos/hourglass.mp4"
                autoPlay
                loop
                muted
                playsInline
                className="w-10 h-10 object-contain "
              ></video>
            </div>

            <div>
              <h1 className="text-lg font-bold text-text-primary">
                GPU Regression
              </h1>
              <p className="mt-1 text-xs text-text-secondary">
                Performance Prediction
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsOpen(false)}
            className="rounded-lg p-2 text-text-secondary transition hover:bg-primary-light lg:hidden"
            aria-label="بستن منو"
          >
            <X size={21} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="sidebar-scroll flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold text-text-muted">
            منوی اصلی
          </p>

          <div className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;

              const isActive =
                item.href === "/dashboard"
                  ? pathname === item.href
                  : pathname === item.href ||
                    pathname.startsWith(item.href + "/");

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`
                    group flex items-center gap-3
                    rounded-xl px-3 py-3
                    text-sm font-medium
                    transition-all duration-200
                    ease-out hover:-translate-y-1 hover:shadow-lg
                    ${
                      isActive
                        ? "active-sidebar shadow-sm"
                        : "text-text-secondary hover:bg-primary-light hover:text-text-primary"
                    }
                  `}
                >
                  <Icon
                    size={20}
                    strokeWidth={isActive ? 2.3 : 1.8}
                    className="shrink-0"
                  />

                  <span className="flex-1">{item.title}</span>

                  {isActive && <ChevronLeft size={16} className="shrink-0" />}
                </Link>
              );
            })}
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="min-h-screen lg:mr-72">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-background/95 px-5 backdrop-blur-md md:px-8">
          <button
            onClick={() => setIsOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-white text-text-primary transition hover:bg-primary-light lg:hidden"
            aria-label="باز کردن منو"
          >
            <Menu size={22} />
          </button>

          <div>
            <p className="text-sm font-semibold text-text-primary">
              سیستم تحلیل و پیش‌بینی عملکرد GPU
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              GPU Kernel Performance Analysis
            </p>
          </div>
        </header>

        {/* Page Content */}
        <div className="animate-page-enter p-5 md:p-8">{children}</div>
      </main>
    </div>
  );
}
