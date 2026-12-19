import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Leaf,
  Microscope,
  ShieldCheck,
} from "lucide-react";
import { resolveImageUrl } from "../lib/api";
import type { Diagnosis } from "../types/api";

interface DiagnosisResultCardProps {
  diagnosis: Diagnosis;
}

export function DiagnosisResultCard({ diagnosis }: DiagnosisResultCardProps) {
  const imageUrl = resolveImageUrl(diagnosis.images[0]?.image_url);
  const confidenceNum =
    diagnosis.confidence !== null ? Number(diagnosis.confidence) : null;
  const isUnknownPlant = diagnosis.plant_name === "Tidak diketahui";
  const hasDisease = Boolean(diagnosis.disease_name);

  const badge = isUnknownPlant
    ? {
        label: "Bukan Tanaman",
        classes: "bg-stone-100 text-stone-700 border-stone-200",
        Icon: HelpCircle,
      }
    : hasDisease
      ? {
          label: "Terdeteksi Penyakit",
          classes: "bg-amber-50 text-amber-800 border-amber-200",
          Icon: AlertTriangle,
        }
      : {
          label: "Tanaman Sehat",
          classes: "bg-emerald-50 text-emerald-800 border-emerald-200",
          Icon: CheckCircle2,
        };

  const formattedDate = new Date(diagnosis.created_at).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      {imageUrl && (
        <div className="relative aspect-[16/10] w-full bg-stone-100 sm:aspect-[16/9]">
          <img
            src={imageUrl}
            alt={diagnosis.plant_name}
            className="h-full w-full object-cover"
          />
        </div>
      )}

      <div className="space-y-5 p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium tracking-wide text-stone-500 uppercase">
              Hasil Analisis AI
            </p>
            <h3 className="mt-1 text-xl font-bold text-stone-900">
              {diagnosis.plant_name}
            </h3>
            {diagnosis.disease_name && (
              <p className="mt-0.5 text-base font-semibold text-amber-700">
                {diagnosis.disease_name}
              </p>
            )}
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${badge.classes}`}
          >
            <badge.Icon className="h-3.5 w-3.5" />
            {badge.label}
          </span>
        </div>

        {confidenceNum !== null && (
          <div className="rounded-xl bg-stone-50 p-3.5">
            <div className="flex items-center justify-between text-xs font-medium text-stone-600">
              <span>Tingkat Keyakinan</span>
              <span className="font-bold text-stone-900">
                {confidenceNum.toFixed(1)}%
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-stone-200">
              <div
                className={`h-full rounded-full transition-all ${
                  hasDisease ? "bg-amber-500" : "bg-emerald-600"
                }`}
                style={{ width: `${Math.min(100, Math.max(0, confidenceNum))}%` }}
              />
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-1">
          <ResultListSection
            title="Gejala Teramati"
            items={diagnosis.symptoms}
            emptyText="Tidak ada gejala penyakit yang menonjol."
            icon={<Leaf className="h-4 w-4 text-emerald-700" />}
          />
          <ResultListSection
            title="Kemungkinan Penyebab"
            items={diagnosis.causes}
            emptyText="Tidak ada penyebab penyakit yang teridentifikasi."
            icon={<Microscope className="h-4 w-4 text-amber-700" />}
          />
          <ResultListSection
            title="Rekomendasi Penanganan"
            items={diagnosis.recommendations}
            emptyText="Pertahankan perawatan rutin dan pemantauan berkala."
            icon={<ShieldCheck className="h-4 w-4 text-emerald-700" />}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3 text-xs text-stone-400">
          <span>Model: {diagnosis.ai_model}</span>
          <span>{formattedDate}</span>
        </div>
      </div>
    </div>
  );
}

function ResultListSection({
  title,
  items,
  emptyText,
  icon,
}: {
  title: string;
  items: string[];
  emptyText: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-stone-100 bg-stone-50/60 p-3.5">
      <div className="flex items-center gap-2 text-sm font-semibold text-stone-800">
        {icon}
        <span>{title}</span>
      </div>
      {items.length > 0 ? (
        <ul className="mt-2 space-y-1.5 text-sm text-stone-700">
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-stone-500">{emptyText}</p>
      )}
    </div>
  );
}
