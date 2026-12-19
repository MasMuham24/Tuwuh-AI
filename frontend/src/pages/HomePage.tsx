import { useEffect, useState, type FormEvent } from "react";
import {
  Bell,
  BookOpen,
  Bug,
  History,
  LogIn,
  LogOut,
  ScanLine,
  Search,
  Sprout,
  User as UserIcon,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { fetchDiagnoses, fetchPlants, resolveImageUrl } from "../lib/api";
import type { Diagnosis, Plant } from "../types/api";

interface HomePageProps {
  onNavigateScan: () => void;
  onNavigateCatalog: (tab: "plants" | "diseases", query?: string) => void;
  onNavigateHistory: () => void;
  onOpenAuth: () => void;
}

export function HomePage({
  onNavigateScan,
  onNavigateCatalog,
  onNavigateHistory,
  onOpenAuth,
}: HomePageProps) {
  const { user, signOut } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [recentDiagnoses, setRecentDiagnoses] = useState<Diagnosis[]>([]);
  const [featuredPlants, setFeaturedPlants] = useState<Plant[]>([]);

  useEffect(() => {
    fetchPlants({ limit: 4 })
      .then((res) => setFeaturedPlants(res.items))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) {
      setRecentDiagnoses([]);
      return;
    }
    fetchDiagnoses({ page: 1, limit: 3 })
      .then((res) => setRecentDiagnoses(res.items))
      .catch(() => {});
  }, [user]);

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    onNavigateCatalog("plants", searchQuery);
  }

  const quickActions = [
    {
      label: "Care Guide",
      Icon: BookOpen,
      onClick: () => onNavigateCatalog("plants"),
    },
    {
      label: "Penyakit",
      Icon: Bug,
      onClick: () => onNavigateCatalog("diseases"),
    },
    {
      label: "Riwayat",
      Icon: History,
      onClick: onNavigateHistory,
    },
    {
      label: "AI Diagnosis",
      Icon: ScanLine,
      onClick: onNavigateScan,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top User Greeting Header */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            if (!user) onOpenAuth();
          }}
          className="flex items-center gap-3 text-left"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-[#233A28] text-white shadow-sm">
            <UserIcon className="h-5 w-5" />
          </div>
          <div>
            <p className="inline-flex items-center gap-1 text-xs font-medium text-stone-500">
              <span>Plant Lover</span>
              <Sprout className="h-3.5 w-3.5 text-[#4E7A4A]" />
            </p>
            <p className="text-sm font-bold text-stone-900">
              {user ? user.name : "Tamu (Ketuk untuk Masuk)"}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={user ? onNavigateHistory : onOpenAuth}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/80 bg-white/85 text-stone-700 shadow-sm backdrop-blur-sm transition hover:bg-white"
            aria-label="Riwayat & Notifikasi"
          >
            <Bell className="h-5 w-5" />
          </button>

          {user ? (
            <button
              type="button"
              onClick={signOut}
              className="flex h-11 items-center gap-1.5 rounded-full border border-white/80 bg-white/90 px-3.5 text-xs font-semibold text-stone-700 shadow-sm transition hover:bg-white md:hidden"
              aria-label="Keluar"
            >
              <LogOut className="h-4 w-4 text-stone-600" />
              <span>Keluar</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="flex h-11 items-center gap-1.5 rounded-full bg-[#233A28] px-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#1A2D1F] md:hidden"
            >
              <LogIn className="h-4 w-4" />
              <span>Masuk</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Title */}
      <div>
        <h1 className="text-[2rem] leading-[1.12] font-bold tracking-[-0.03em] text-[#17231A] sm:text-4xl">
          What Are We
          <br />
          <span className="text-[#3C6A42]">Growing</span> Today?
        </h1>
      </div>

      {/* Pill Search Bar */}
      <form onSubmit={handleSearchSubmit} className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-stone-400" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari tanaman, gejala, atau penyakit..."
          className="h-13 w-full rounded-full border border-white/80 bg-white/90 pr-14 pl-11 text-base text-stone-900 shadow-sm backdrop-blur-sm outline-none placeholder:text-stone-400 focus:border-[#4E7A4A]"
        />
        <button
          type="button"
          onClick={onNavigateScan}
          className="absolute top-1/2 right-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-stone-600 transition hover:bg-stone-100"
          aria-label="Buka Scanner AI"
        >
          <ScanLine className="h-4 w-4" />
        </button>
      </form>

      {/* Responsive Workspace Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Featured AI Plant Scan Banner Card */}
          <div className="relative overflow-hidden rounded-[28px] border border-white/80 bg-gradient-to-br from-[#F7FAF5] via-[#EBF2E4] to-[#DCE8D1] p-5 shadow-sm sm:p-6">
            <div className="grid grid-cols-12 items-center gap-3">
              <div className="col-span-7 space-y-2.5 sm:col-span-7">
                <h2 className="text-xl font-extrabold tracking-tight text-[#17231A] sm:text-2xl">
                  AI Plant Scan
                </h2>
                <p className="text-xs leading-relaxed font-medium text-stone-600 sm:text-sm">
                  Identifikasi tanaman &amp; penyakit daun dalam hitungan detik
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={onNavigateScan}
                    className="btn-forest-pill inline-flex h-10 items-center rounded-full px-5 text-xs font-semibold text-white transition sm:h-11 sm:px-6 sm:text-sm"
                  >
                    Scan Now
                  </button>
                </div>
              </div>

              <div className="relative col-span-5 flex justify-end">
                <div className="group relative h-32 w-32 overflow-hidden rounded-2xl sm:h-40 sm:w-40">
                  <img
                    src="/images/hero-plant.jpg"
                    alt="AI Plant Scan preview"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* Mini corner reticle */}
                  <div className="animate-reticle-pulse pointer-events-none absolute inset-2">
                    <span className="absolute top-0 left-0 h-4 w-4 rounded-tl-md border-t-2 border-l-2 border-[#A3E685]" />
                    <span className="absolute top-0 right-0 h-4 w-4 rounded-tr-md border-t-2 border-r-2 border-[#A3E685]" />
                    <span className="absolute bottom-0 left-0 h-4 w-4 rounded-bl-md border-b-2 border-l-2 border-[#A3E685]" />
                    <span className="absolute right-0 bottom-0 h-4 w-4 rounded-br-md border-r-2 border-b-2 border-[#A3E685]" />
                    <div className="animate-scan-sweep absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-transparent via-[#A3E685]/45 to-transparent" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4 Quick Action Tiles */}
          <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5">
            {quickActions.map(({ label, Icon, onClick }) => (
              <button
                key={label}
                type="button"
                onClick={onClick}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/80 bg-white/85 px-2 py-3.5 text-center shadow-sm backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white active:scale-95"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF4EA] text-[#233A28]">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-[11px] font-semibold text-stone-800 sm:text-xs">
                  {label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Identifications / Catalog Highlights */}
        <div className="space-y-3 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#17231A]">
              {user ? "Recent Identifications" : "Tanaman Populer"}
            </h2>
            <button
              type="button"
              onClick={
                user ? onNavigateHistory : () => onNavigateCatalog("plants")
              }
              className="text-xs font-semibold text-[#3C6A42] hover:underline"
            >
              See All
            </button>
          </div>

          {user ? (
            recentDiagnoses.length > 0 ? (
              <div className="space-y-2.5">
                {recentDiagnoses.map((item) => {
                  const thumb = resolveImageUrl(item.images[0]?.image_url);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={onNavigateHistory}
                      className="flex w-full items-center gap-3.5 rounded-2xl border border-white/80 bg-white/90 p-3 text-left shadow-sm transition hover:bg-white"
                    >
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={item.plant_name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-stone-400">
                            <Sprout className="h-5 w-5" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-stone-900">
                          {item.plant_name}
                        </p>
                        <p className="truncate text-xs font-medium text-stone-500">
                          {item.disease_name || "Tanaman Sehat"}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] font-medium text-stone-400">
                        {new Date(item.created_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-white/70 p-6 text-center">
                <p className="text-sm font-medium text-stone-600">
                  Belum ada riwayat scan.
                </p>
                <button
                  type="button"
                  onClick={onNavigateScan}
                  className="mt-3 inline-flex h-9 items-center rounded-full bg-[#233A28] px-4 text-xs font-semibold text-white"
                >
                  Mulai Scan Pertama
                </button>
              </div>
            )
          ) : (
            <div className="space-y-2.5">
              {featuredPlants.map((plant) => (
                <button
                  key={plant.id}
                  type="button"
                  onClick={() => onNavigateCatalog("diseases")}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/90 p-3.5 text-left shadow-sm transition hover:bg-white"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-stone-900">
                      {plant.name}
                    </p>
                    <p className="truncate text-xs italic text-stone-500">
                      {plant.scientific_name}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#EEF4EA] px-2.5 py-1 text-[11px] font-semibold text-[#233A28]">
                    Katalog
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
