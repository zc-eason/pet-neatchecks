import type { PetSafetyStatus, RiskLevel } from "@/types";

export function RiskBadge({
  level,
  prefix,
}: {
  level: RiskLevel;
  prefix?: string;
}) {
  const styles: Record<RiskLevel, string> = {
    toxic: "border-rose-200 bg-rose-50 text-rose-800",
    caution: "border-amber-200 bg-amber-50 text-amber-800",
    safe: "border-emerald-200 bg-emerald-50 text-emerald-800",
  };

  const labels: Record<RiskLevel, string> = {
    toxic: "Toxic / Avoid",
    caution: "Caution",
    safe: "Pet-Safe",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${styles[level]}`}
    >
      {prefix ? `${prefix}: ` : ""}
      {labels[level]}
    </span>
  );
}

export function PetStatusBadge({
  status,
  speciesLabel,
}: {
  status: PetSafetyStatus;
  speciesLabel: "Cats" | "Dogs";
}) {
  const styles: Record<PetSafetyStatus, string> = {
    safe: "border-emerald-200 bg-emerald-50 text-emerald-800",
    caution: "border-amber-200 bg-amber-50 text-amber-800",
    avoid: "border-rose-200 bg-rose-50 text-rose-800",
    varies: "border-slate-200 bg-slate-50 text-slate-700",
  };

  const labels: Record<PetSafetyStatus, string> = {
    safe: "Safe",
    caution: "Caution",
    avoid: "Avoid",
    varies: "Varies by SKU",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${styles[status]}`}
    >
      {speciesLabel}: {labels[status]}
    </span>
  );
}
