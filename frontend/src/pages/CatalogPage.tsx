import { useEffect, useState } from "react";
import { Bug, Loader2, Search, Sprout } from "lucide-react";
import { fetchDiseases, fetchPlants } from "../lib/api";
import type { Disease, Plant } from "../types/api";

interface CatalogPageProps {
  initialTab?: "plants" | "diseases";
  initialSearch?: string;
} 

export function CatalogPage({
  initialTab = "plants",
  initialSearch = "",
}: CatalogPageProps) {
  const [tab, setTab] = useState<"plants" | "diseases">(initialTab);
  const [search, setSearch] = useState(initialSearch);
  const [selectedPlantId, setSelectedPlantId] = useState<number | null>(null);

  const [plants, setPlants] = useState<Plant[]>([]);
  const [allPlants, setAllPlants] = useState<Plant[]>([]);
  const [diseases, setDiseases] = useState<Disease[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setSearch(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    fetchPlants({ limit: 100 })
      .then((res) => setAllPlants(res.items))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const timer = setTimeout(async () => {
      try {
        if (tab === "plants") {
          const res = await fetchPlants({ limit: 50, search });
          if (!cancelled) setPlants(res.items);
        } else {
          const res = await fetchDiseases({
            limit: 50,
            plant_id: selectedPlantId ?? undefined,
            search,
          });
          if (!cancelled) setDiseases(res.items);
        }
      } catch {
        if (!cancelled) setError("Gagal memuat data katalog.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 200);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [tab, search, selectedPlantId]);

  const plantNameMap = new Map(allPlants.map((p) => [p.id, p.name]));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#17231A]">
          Katalog Tanaman &amp; Penyakit
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Referensi tanaman budidaya dan penyakit umum di Indonesia.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-full border border-white/80 bg-white/90 p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setTab("plants")}
            className={`flex h-9 items-center gap-2 rounded-full px-4 text-sm font-semibold transition ${
              tab === "plants"
                ? "bg-[#233A28] text-white"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <Sprout className="h-4 w-4" />
            <span>Tanaman</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("diseases")}
            className={`flex h-9 items-center gap-2 rounded-full px-4 text-sm font-semibold transition ${
              tab === "diseases"
                ? "bg-[#233A28] text-white"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            <Bug className="h-4 w-4" />
            <span>Penyakit</span>
          </button>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              tab === "plants"
                ? "Cari tanaman atau nama ilmiah..."
                : "Cari nama penyakit..."
            }
            className="h-11 w-full rounded-full border border-white/80 bg-white/90 pr-4 pl-10 text-base shadow-sm outline-none focus:border-[#4E7A4A]"
          />
        </div>
      </div>

      {tab === "diseases" && allPlants.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedPlantId(null)}
            className={`h-9 shrink-0 rounded-full border px-3.5 text-xs font-semibold transition ${
              selectedPlantId === null
                ? "border-[#233A28] bg-[#233A28] text-white"
                : "border-white/80 bg-white/85 text-stone-700 hover:bg-white"
            }`}
          >
            Semua Tanaman
          </button>
          {allPlants.map((plant) => (
            <button
              key={plant.id}
              type="button"
              onClick={() => setSelectedPlantId(plant.id)}
              className={`h-9 shrink-0 rounded-full border px-3.5 text-xs font-semibold transition ${
                selectedPlantId === plant.id
                  ? "border-[#233A28] bg-[#233A28] text-white"
                  : "border-white/80 bg-white/85 text-stone-700 hover:bg-white"
              }`}
            >
              {plant.name}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-stone-500">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : tab === "plants" ? (
        plants.length === 0 ? (
          <EmptyCatalog text="Tanaman tidak ditemukan." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {plants.map((plant) => (
              <button
                key={plant.id}
                type="button"
                onClick={() => {
                  setSelectedPlantId(plant.id);
                  setSearch("");
                  setTab("diseases");
                }}
                className="flex flex-col rounded-[24px] border border-white/80 bg-white/90 p-5 text-left shadow-sm backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-[#17231A]">
                    {plant.name}
                  </h3>
                  <span className="rounded-full bg-[#EEF4EA] px-2.5 py-0.5 text-xs font-semibold text-[#233A28]">
                    Penyakit
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-medium italic text-stone-500">
                  {plant.scientific_name}
                </p>
                <p className="mt-3 line-clamp-3 text-sm text-stone-600">
                  {plant.description}
                </p>
              </button>
            ))}
          </div>
        )
      ) : diseases.length === 0 ? (
        <EmptyCatalog text="Penyakit tidak ditemukan." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {diseases.map((disease) => (
            <div
              key={disease.id}
              className="flex flex-col rounded-[24px] border border-white/80 bg-white/90 p-5 shadow-sm backdrop-blur-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-bold text-[#17231A]">
                  {disease.name}
                </h3>
                {disease.plant_id && plantNameMap.get(disease.plant_id) && (
                  <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                    {plantNameMap.get(disease.plant_id)}
                  </span>
                )}
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
                {disease.description}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EmptyCatalog({ text }: { text: string }) {
  return (
    <div className="rounded-[24px] border border-dashed border-stone-300 bg-white/70 p-10 text-center text-sm text-stone-500">
      {text}
    </div>
  );
}
