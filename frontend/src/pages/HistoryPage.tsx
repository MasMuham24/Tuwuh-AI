import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  History,
  Loader2,
  Lock,
  LogOut,
  X,
} from "lucide-react";
import { DiagnosisResultCard } from "../components/DiagnosisResultCard";
import { useAuth } from "../context/AuthContext";
import { fetchDiagnoses, resolveImageUrl } from "../lib/api";
import type { Diagnosis } from "../types/api";

interface HistoryPageProps {
  onOpenAuth: () => void;
}

export function HistoryPage({ onOpenAuth }: HistoryPageProps) {
  const { user, signOut } = useAuth();
  const [items, setItems] = useState<Diagnosis[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [selected, setSelected] = useState<Diagnosis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setItems([]);
      setSelected(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchDiagnoses({ page, limit: 12 })
      .then((res) => {
        if (cancelled) return;
        setItems(res.items);
        setTotalPages(res.total_pages);
      })
      .catch(() => {
        if (!cancelled) setError("Gagal memuat riwayat diagnosis.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user, page]);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="mt-3 text-lg font-bold text-stone-900">
          Riwayat Diagnosis Tersimpan di Akun Anda
        </h2>
        <p className="mt-1 max-w-sm text-sm text-stone-500">
          Masuk atau daftar untuk melihat seluruh hasil analisis daun yang
          pernah Anda lakukan.
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="mt-5 h-11 rounded-xl bg-emerald-800 px-5 text-sm font-semibold text-white hover:bg-emerald-900"
        >
          Masuk / Daftar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">
            Riwayat Diagnosis
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Ketuk kartu untuk melihat detail gejala, penyebab, dan penanganan.
          </p>
        </div>

        <button
          type="button"
          onClick={signOut}
          className="flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-white/80 bg-white/90 px-3.5 text-xs font-semibold text-stone-700 shadow-sm transition hover:bg-white md:hidden"
        >
          <LogOut className="h-4 w-4 text-stone-600" />
          <span>Keluar</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-stone-500">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
          <History className="h-8 w-8 text-stone-400" />
          <p className="mt-2 text-sm font-medium text-stone-600">
            Belum ada riwayat diagnosis.
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const imgUrl = resolveImageUrl(item.images[0]?.image_url);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelected(item)}
                  className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white text-left shadow-sm transition hover:border-emerald-300 hover:shadow-md"
                >
                  <div className="aspect-[16/10] w-full bg-stone-100">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={item.plant_name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-stone-400">
                        Tidak ada gambar
                      </div>
                    )}
                  </div>
                  <div className="space-y-1 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-bold text-stone-900">
                        {item.plant_name}
                      </span>
                      {item.confidence !== null && (
                        <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-700">
                          {Number(item.confidence).toFixed(0)}%
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-medium text-amber-700">
                      {item.disease_name || "Tidak ada penyakit terdeteksi"}
                    </p>
                    <p className="pt-1 text-xs text-stone-400">
                      {new Date(item.created_at).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="flex h-10 items-center gap-1 rounded-xl border border-stone-300 bg-white px-3 text-sm font-medium text-stone-700 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Sebelumnya</span>
              </button>
              <span className="text-sm font-medium text-stone-600">
                {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="flex h-10 items-center gap-1 rounded-xl border border-stone-300 bg-white px-3 text-sm font-medium text-stone-700 disabled:opacity-40"
              >
                <span>Berikutnya</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4">
          <div className="animate-sheet-up relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-[#F6F7F4] p-4 shadow-xl sm:rounded-2xl sm:p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-stone-900">
                Detail Diagnosis
              </h2>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-stone-600 shadow-sm hover:bg-stone-100"
                aria-label="Tutup detail"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <DiagnosisResultCard diagnosis={selected} />
          </div>
        </div>
      )}
    </div>
  );
}
