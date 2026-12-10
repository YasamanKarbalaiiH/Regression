import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-white px-6">
      <div className="max-w-xl text-center">
        <div className="flex flex-col items-center justify-center">
          <video
            src="/videos/clock.mp4"
            autoPlay
            loop
            muted
            playsInline
            className="w-40 h-40 object-contain mb-5"
          ></video>
          <h1 className="text-4xl font-bold text-primary-dark mb-4">
            GPU Performance Prediction
          </h1>
        </div>

        <p className="text-text-secondary mb-8 leading-8 ">
          پیش‌بینی زمان اجرای محاسبات روی GPU با الگوریتم های مختلف رگرسیون
        </p>

        <Link
          href="/dashboard"
          className="transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg inline-block rounded-xl bg-primary px-8 py-3 text-white hover:bg-primary-dark"
        >
          ورود به داشبورد
        </Link>
      </div>
    </main>
  );
}
