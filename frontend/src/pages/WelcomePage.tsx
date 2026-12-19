import { ArrowRight, Leaf, Sparkles } from "lucide-react";

interface WelcomePageProps {
  onGetStarted: () => void;
  onOpenAuth: () => void;
}

export function WelcomePage({ onGetStarted, onOpenAuth }: WelcomePageProps) {
  return (
    <div className="botanical-canvas relative flex min-h-[100dvh] flex-col justify-between overflow-hidden px-5 pt-6 pb-8 sm:px-8 lg:px-14">
      {/* Subtle vertical botanical lines */}
      <div className="pointer-events-none absolute top-24 right-10 hidden gap-3 opacity-25 sm:flex lg:right-24">
        <div className="h-32 w-px bg-[#4E7A4A]" />
        <div className="mt-8 h-40 w-px bg-[#4E7A4A]" />
        <div className="mt-3 h-28 w-px bg-[#4E7A4A]" />
      </div>

      {/* Top Social Proof Bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-emerald-800 text-xs font-bold text-white">
              A
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-lime-700 text-xs font-bold text-white">
              B
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-stone-700 text-xs font-bold text-white">
              S
            </span>
          </div>
          <div>
            <p className="text-[11px] font-medium text-stone-500">
              Dipercaya Petani &amp; Pecinta Tanaman
            </p>
            <p className="text-xs font-bold text-stone-900">
              TuwuhAI Smart Plant Care
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenAuth}
          className="hidden h-10 items-center gap-2 rounded-full border border-stone-900/10 bg-white/80 px-4 text-xs font-semibold text-stone-800 backdrop-blur-sm transition hover:bg-white sm:inline-flex"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#3C6A42]" />
          <span>Masuk Akun</span>
        </button>
      </header>

      {/* Main Split Hero */}
      <main className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-8 py-6 lg:grid-cols-12 lg:gap-12">
        <div className="animate-enter space-y-5 lg:col-span-6">
          <h1 className="text-[3.1rem] leading-[1.02] font-extrabold tracking-[-0.04em] text-[#17231A] sm:text-6xl lg:text-7xl">
            Future
            <br />
            Plant
            <br />
            <span className="text-[#3C6A42]">Care</span>
          </h1>

          <div className="flex max-w-sm items-start gap-2.5 text-sm leading-relaxed font-medium text-stone-600 sm:text-base">
            <Leaf className="mt-1 h-4 w-4 shrink-0 text-[#4E7A4A]" />
            <p>
              Deteksi penyakit daun tanaman secara instan dan panduan perawatan
              akurat berbasis Gemini AI.
            </p>
          </div>

          {/* Desktop CTA */}
          <div className="hidden pt-4 lg:block">
            <button
              type="button"
              onClick={onGetStarted}
              className="btn-forest-pill group inline-flex h-15 items-center gap-10 rounded-full pr-2.5 pl-7 text-base font-semibold text-white transition"
            >
              <span>Get Started</span>
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#68935B]/80 text-white transition group-hover:translate-x-0.5">
                <ArrowRight className="h-5 w-5" />
              </span>
            </button>
            <p className="mt-4 text-sm text-stone-600">
              Sudah punya akun?{" "}
              <button
                type="button"
                onClick={onOpenAuth}
                className="font-bold text-[#1A2D1F] underline-offset-4 hover:underline"
              >
                Sign in
              </button>
            </p>
          </div>
        </div>

        <div className="animate-enter-delay-1 relative flex justify-center lg:col-span-6 lg:justify-end">
          <div className="animate-float-slow relative w-full max-w-[340px] overflow-hidden rounded-[36px] border border-white/60 bg-white/40 shadow-2xl shadow-emerald-950/10 backdrop-blur-sm sm:max-w-[420px]">
            <img
              src="/images/hero-plant.jpg"
              alt="Tanaman hias sehat TuwuhAI"
              className="aspect-[4/4.6] w-full object-cover"
            />
          </div>
        </div>
      </main>

      {/* Mobile / Tablet Bottom CTA */}
      <footer className="animate-enter-delay-2 relative z-10 mx-auto w-full max-w-md space-y-3 pt-2 lg:hidden">
        <button
          type="button"
          onClick={onGetStarted}
          className="btn-forest-pill group flex h-15 w-full items-center justify-between rounded-full pr-2 pl-7 text-base font-semibold text-white transition"
        >
          <span>Get Started</span>
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#68935B]/80 text-white transition group-hover:translate-x-0.5">
            <ArrowRight className="h-5 w-5" />
          </span>
        </button>

        <p className="text-center text-xs font-medium text-stone-600">
          Sudah punya akun?{" "}
          <button
            type="button"
            onClick={onOpenAuth}
            className="font-bold text-[#1A2D1F] underline-offset-2 hover:underline"
          >
            Sign in
          </button>
        </p>
      </footer>
    </div>
  );
}
