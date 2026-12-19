import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  Camera,
  ChevronLeft,
  Loader2,
  Sparkles,
  Upload,
  X,
  Zap,
} from "lucide-react";
import { DiagnosisResultCard } from "../components/DiagnosisResultCard";
import { PlantSelect } from "../components/PlantSelect";
import { useAuth } from "../context/AuthContext";
import { ApiError, createDiagnosis, fetchPlants } from "../lib/api";
import type { Diagnosis, Plant } from "../types/api";

interface ScanPageProps {
  onBack: () => void;
  onOpenAuth: () => void;
}

export function ScanPage({ onBack, onOpenAuth }: ScanPageProps) {
  const { user } = useAuth();
  const [plants, setPlants] = useState<Plant[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [plantId, setPlantId] = useState<string>("");
  const [plantName, setPlantName] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [showTips, setShowTips] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Diagnosis | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchPlants({ limit: 100 })
      .then((res) => setPlants(res.items))
      .catch(() => {});
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileSelected(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
    setError(null);
  }

  function clearScan() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) {
      onOpenAuth();
      return;
    }
    if (!selectedFile) {
      setError("Ambil atau pilih foto daun terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const diagnosis = await createDiagnosis({
        image: selectedFile,
        plant_id: plantId ? Number(plantId) : null,
        plant_name: plantId ? undefined : plantName,
        symptoms_description: symptoms,
      });
      setResult(diagnosis);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Gagal memproses diagnosis. Periksa koneksi Anda.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  const confidencePercent =
    result?.confidence !== null && result?.confidence !== undefined
      ? Math.min(100, Math.max(0, Number(result.confidence)))
      : submitting
        ? 68
        : 0;

  return (
    <div className="space-y-5">
      {/* Top Scanner Header */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/80 bg-white/90 text-stone-800 shadow-sm backdrop-blur-sm transition hover:bg-white"
          aria-label="Kembali"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <h1 className="text-base font-bold text-[#17231A] sm:text-lg">
          AI Plant Scan
        </h1>

        <button
          type="button"
          onClick={() => setShowTips((v) => !v)}
          className={`flex h-10 w-10 items-center justify-center rounded-full border shadow-sm transition ${
            showTips
              ? "border-[#233A28] bg-[#233A28] text-white"
              : "border-white/80 bg-white/90 text-stone-800 hover:bg-white"
          }`}
          aria-label="Tips Foto"
        >
          <Zap className="h-4 w-4" />
        </button>
      </div>

      {showTips && (
        <div className="rounded-2xl border border-emerald-200 bg-white/90 p-3.5 text-xs text-stone-700 shadow-sm">
          Pastikan daun terlihat jelas di dalam bingkai scanner, pencahayaan
          cukup, dan hindari blur agar Gemini AI membaca gejala secara akurat.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Live Viewfinder + Reticle + Glass Bottom Sheet */}
        <div className="min-w-0 lg:col-span-6">
          <div className="relative overflow-hidden rounded-[32px] border border-white/60 bg-[#152218] shadow-xl">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileSelected}
              className="hidden"
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              onChange={handleFileSelected}
              className="hidden"
            />

            {/* Photo Stage */}
            <div className="relative aspect-[4/4.6] w-full sm:aspect-[4/4.2]">
              <img
                src={previewUrl || "/images/scan-leaf-demo.jpg"}
                alt="Scanner daun TuwuhAI"
                className={`h-full w-full object-cover transition ${
                  !previewUrl ? "opacity-85" : "opacity-100"
                }`}
              />

              {/* Glowing Scanner Reticle + Live Laser Sweep */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-10 pb-28">
                <div className="animate-reticle-pulse relative h-52 w-52 overflow-hidden rounded-3xl sm:h-60 sm:w-60">
                  <span className="absolute top-0 left-0 h-12 w-12 rounded-tl-3xl border-t-[3px] border-l-[3px] border-[#B2F296]" />
                  <span className="absolute top-0 right-0 h-12 w-12 rounded-tr-3xl border-t-[3px] border-r-[3px] border-[#B2F296]" />
                  <span className="absolute bottom-0 left-0 h-12 w-12 rounded-bl-3xl border-b-[3px] border-l-[3px] border-[#B2F296]" />
                  <span className="absolute right-0 bottom-0 h-12 w-12 rounded-br-3xl border-r-[3px] border-b-[3px] border-[#B2F296]" />

                  <div
                    className={`absolute inset-x-2 top-0 h-16 ${
                      submitting
                        ? "animate-scan-sweep-fast"
                        : "animate-scan-sweep"
                    }`}
                  >
                    <div className="h-0.5 w-full rounded-full bg-[#B2F296] shadow-[0_0_16px_3px_rgba(178,242,150,0.85)]" />
                    <div className="h-12 w-full bg-gradient-to-b from-[#B2F296]/30 to-transparent" />
                  </div>
                </div>
              </div>

              {/* Glassmorphic Bottom Identification Overlay */}
              <div className="glass-sheet absolute right-3 bottom-3 left-3 rounded-[24px] border border-white/70 p-4 shadow-lg">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold tracking-wide text-stone-500 uppercase">
                      {submitting
                        ? "Identifying..."
                        : result
                          ? "Identification Complete"
                          : previewUrl
                            ? "Photo Ready"
                            : "Select Leaf Photo"}
                    </p>
                    <h2 className="mt-0.5 text-lg font-extrabold text-[#17231A]">
                      {result ? result.plant_name : "AI Plant Scan"}
                    </h2>
                    <p className="text-xs font-semibold text-[#3C6A42]">
                      {result && result.confidence !== null
                        ? `${Number(result.confidence).toFixed(0)}% Match${
                            result.disease_name
                              ? ` • ${result.disease_name}`
                              : " • Sehat"
                          }`
                        : submitting
                          ? "Menganalisis gejala daun..."
                          : "JPEG, PNG, atau WebP (maks. 10 MB)"}
                    </p>
                  </div>

                  {(previewUrl || result) && (
                    <button
                      type="button"
                      onClick={clearScan}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-stone-700 shadow-sm hover:bg-white"
                      aria-label="Reset foto"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Progress Bar */}
                {(submitting || result) && (
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-stone-300/70">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r from-[#1A2D1F] via-[#4C7A47] to-[#A3E685] transition-all duration-500 ${
                        submitting ? "animate-pulse" : ""
                      }`}
                      style={{
                        width: `${
                          result && result.confidence === null
                            ? 100
                            : confidencePercent
                        }%`,
                      }}
                    />
                  </div>
                )}

                {/* Quick Camera / Gallery Controls */}
                {!submitting && (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#1F3424] px-3 text-xs font-semibold text-white transition hover:bg-[#16271A]"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      <span>Kamera</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white/90 px-3 text-xs font-semibold text-stone-800 transition hover:bg-white"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Pilih Foto</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Context Form + Detailed Diagnosis Report */}
        <div className="min-w-0 space-y-5 lg:col-span-6">
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-[28px] border border-white/80 bg-white/90 p-5 shadow-sm backdrop-blur-sm"
          >
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-stone-800">
                Jenis Tanaman (Opsional)
              </label>
              <PlantSelect
                plants={plants}
                value={plantId}
                onChange={setPlantId}
              />
            </div>

            {!plantId && (
              <div>
                <label className="block text-sm font-semibold text-stone-800">
                  Nama Tanaman Lainnya (Opsional)
                </label>
                <input
                  type="text"
                  maxLength={150}
                  value={plantName}
                  onChange={(e) => setPlantName(e.target.value)}
                  placeholder="Misal: Monstera, Kopi, Mangga"
                  className="mt-1.5 h-11 w-full rounded-xl border border-stone-200 bg-white px-3.5 text-base outline-none focus:border-[#4E7A4A]"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-stone-800">
                Catatan Gejala (Opsional)
              </label>
              <textarea
                rows={2}
                maxLength={1000}
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Contoh: Bercak coklat di ujung daun..."
                className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-base outline-none focus:border-[#4E7A4A]"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-forest-pill flex h-12 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold text-white transition disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Menganalisis Daun...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>{user ? "Mulai Analisis AI" : "Masuk & Analisis"}</span>
                </>
              )}
            </button>
          </form>

          {result && (
            <div className="animate-enter">
              <DiagnosisResultCard diagnosis={result} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
