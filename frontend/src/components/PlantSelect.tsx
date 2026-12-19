import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, Sprout, X } from "lucide-react";
import type { Plant } from "../types/api";

interface PlantSelectProps {
  plants: Plant[];
  value: string;
  onChange: (value: string) => void;
}

export function PlantSelect({ plants, value, onChange }: PlantSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedPlant = useMemo(
    () => plants.find((p) => String(p.id) === value) ?? null,
    [plants, value],
  );

  const filteredPlants = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return plants;
    return plants.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.scientific_name.toLowerCase().includes(q),
    );
  }, [plants, query]);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
      }
    }

    function handleClickOutside(e: MouseEvent) {
      if (
        window.innerWidth >= 640 &&
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  function handleSelect(nextValue: string) {
    onChange(nextValue);
    setOpen(false);
    setQuery("");
  }

  return (
    <div ref={containerRef} className="relative w-full min-w-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex h-11 w-full min-w-0 items-center justify-between gap-2 rounded-xl border border-stone-200 bg-white px-3.5 text-left text-base text-stone-900 transition outline-none hover:border-stone-300 focus:border-[#4E7A4A] focus:ring-2 focus:ring-[#4E7A4A]/20"
      >
        <span className="truncate">
          {selectedPlant
            ? `${selectedPlant.name} (${selectedPlant.scientific_name})`
            : "Deteksi otomatis oleh AI"}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-stone-500 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <>
          {/* Mobile Backdrop */}
          <div
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] sm:hidden"
            onClick={() => setOpen(false)}
          />

          {/* Mobile Bottom Sheet / Desktop Popover */}
          <div
            role="listbox"
            className="animate-sheet-up fixed right-0 bottom-0 left-0 z-50 flex max-h-[75dvh] flex-col rounded-t-[28px] border-t border-stone-200 bg-white shadow-2xl pb-[env(safe-area-inset-bottom)] sm:absolute sm:top-full sm:right-0 sm:bottom-auto sm:left-0 sm:z-30 sm:mt-1.5 sm:max-h-72 sm:rounded-2xl sm:border sm:pb-0 sm:shadow-xl"
          >
            {/* Mobile Drag Handle & Header */}
            <div className="flex flex-col border-b border-stone-100 px-4 pt-2.5 pb-3 sm:hidden">
              <span className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-stone-300" />
              <div className="flex items-center justify-between">
                <span className="text-base font-bold text-[#17231A]">
                  Pilih Jenis Tanaman
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 text-stone-600"
                  aria-label="Tutup pilihan"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Search Input */}
            <div className="border-b border-stone-100 p-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari tanaman..."
                  className="h-10 w-full rounded-xl border border-stone-200 bg-stone-50 pr-3 pl-9 text-base outline-none focus:border-[#4E7A4A] focus:bg-white sm:h-9 sm:text-sm"
                />
              </div>
            </div>

            {/* Options List */}
            <div className="overflow-y-auto p-1.5">
              <button
                type="button"
                role="option"
                aria-selected={value === ""}
                onClick={() => handleSelect("")}
                className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition ${
                  value === ""
                    ? "bg-[#EEF4EA] font-semibold text-[#1A2D1F]"
                    : "text-stone-700 hover:bg-stone-50"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <Sprout className="h-4 w-4 shrink-0 text-[#4E7A4A]" />
                  <span className="truncate text-sm">
                    Deteksi otomatis oleh AI
                  </span>
                </div>
                {value === "" && (
                  <Check className="h-4 w-4 shrink-0 text-[#233A28]" />
                )}
              </button>

              {filteredPlants.length === 0 ? (
                <p className="px-3 py-4 text-center text-xs text-stone-500">
                  Tanaman tidak ditemukan.
                </p>
              ) : (
                filteredPlants.map((plant) => {
                  const selected = String(plant.id) === value;
                  return (
                    <button
                      key={plant.id}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => handleSelect(String(plant.id))}
                      className={`mt-0.5 flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition ${
                        selected
                          ? "bg-[#EEF4EA] text-[#1A2D1F]"
                          : "text-stone-800 hover:bg-stone-50"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {plant.name}
                        </p>
                        <p className="truncate text-xs italic text-stone-500">
                          {plant.scientific_name}
                        </p>
                      </div>
                      {selected && (
                        <Check className="h-4 w-4 shrink-0 text-[#233A28]" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
