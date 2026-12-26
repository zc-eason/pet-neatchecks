"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowDown, Cat, Dog, ShieldAlert, ShieldCheck, Sparkles } from "lucide-react";
import type { SpeciesMode } from "@/types";

const STORAGE_KEY = "petcheck_audience_species";

type GenericLevel = "toxic" | "avoid" | "caution" | "varies" | "safe";

interface PetAudienceViewProps {
  subjectName: string;
  catLevel: GenericLevel;
  dogLevel: GenericLevel;
  catNote?: string;
  dogNote?: string;
  showShopJump?: boolean;
}

const OPTIONS: { id: SpeciesMode; label: string }[] = [
  { id: "both", label: "Cats & Dogs" },
  { id: "cat", label: "Cat Owner View" },
  { id: "dog", label: "Dog Owner View" },
];

function levelMeta(level: GenericLevel) {
  switch (level) {
    case "toxic":
    case "avoid":
      return {
        label: "High Risk / Avoid",
        box: "border-rose-200 bg-rose-50/70",
        badge: "bg-rose-100 text-rose-800 border-rose-200",
        iconColor: "text-rose-700",
        isSafe: false,
      };
    case "caution":
    case "varies":
      return {
        label: "Use Caution / Check Exact Label",
        box: "border-amber-200 bg-amber-50/60",
        badge: "bg-amber-100 text-amber-900 border-amber-200",
        iconColor: "text-amber-700",
        isSafe: false,
      };
    case "safe":
    default:
      return {
        label: "Generally Low Risk",
        box: "border-emerald-200 bg-emerald-50/60",
        badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
        iconColor: "text-emerald-700",
        isSafe: true,
      };
  }
}

export function PetAudienceView({
  subjectName,
  catLevel,
  dogLevel,
  catNote,
  dogNote,
  showShopJump = true,
}: PetAudienceViewProps) {
  const [species, setSpecies] = useState<SpeciesMode>("both");

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = params.get("pet");
      if (fromUrl === "cat" || fromUrl === "dog" || fromUrl === "both") {
        setSpecies(fromUrl);
        window.localStorage.setItem(STORAGE_KEY, fromUrl);
        return;
      }
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "cat" || saved === "dog" || saved === "both") {
        setSpecies(saved);
      }
    } catch {
      // ignore storage restrictions
    }
  }, []);

  const selectSpecies = (next: SpeciesMode) => {
    setSpecies(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  const catMeta = levelMeta(catLevel);
  const dogMeta = levelMeta(dogLevel);
  const activeMeta =
    species === "cat"
      ? catMeta
      : species === "dog"
        ? dogMeta
        : !catMeta.isSafe || !dogMeta.isSafe
          ? catLevel === "toxic" || catLevel === "avoid" || dogLevel === "toxic" || dogLevel === "avoid"
            ? levelMeta("avoid")
            : levelMeta("caution")
          : levelMeta("safe");

  return (
    <div className="mt-6 rounded-2xl border border-[#d6e8de] bg-white p-4 sm:p-5 shadow-sm/30">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
          Customize Verdict For Your Home
        </p>
        <div
          className="inline-flex flex-wrap rounded-xl bg-[#f1f7f3] p-1 gap-1"
          role="tablist"
          aria-label="Pet species view selector"
        >
          {OPTIONS.map((opt) => {
            const active = species === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectSpecies(opt.id)}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-sage-600 text-white shadow-sm"
                    : "text-ink-700 hover:bg-white/80"
                }`}
              >
                {opt.id === "cat" && <Cat className="h-3.5 w-3.5" />}
                {opt.id === "dog" && <Dog className="h-3.5 w-3.5" />}
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={`mt-4 rounded-xl border p-4 ${activeMeta.box}`}>
        <div className="flex items-start gap-3">
          {activeMeta.isSafe ? (
            <ShieldCheck className={`h-5 w-5 shrink-0 mt-0.5 ${activeMeta.iconColor}`} />
          ) : (
            <ShieldAlert className={`h-5 w-5 shrink-0 mt-0.5 ${activeMeta.iconColor}`} />
          )}

          <div className="min-w-0 flex-1">
            {species === "cat" && (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-ink-900">Cat Home Verdict · {subjectName}</p>
                  <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${catMeta.badge}`}>
                    {catMeta.label}
                  </span>
                </div>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-ink-700">
                  {catNote ||
                    (catMeta.isSafe
                      ? `${subjectName} is generally low-risk around cats when used as directed, though always check the exact scent or SKU label.`
                      : `Cats lack liver glucuronidation enzymes to process many essential oils, phenols, and topical actives. Keep ${subjectName} away from cats' grooming surfaces, air, and bedding.`)}
                </p>
              </>
            )}

            {species === "dog" && (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-ink-900">Dog Home Verdict · {subjectName}</p>
                  <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${dogMeta.badge}`}>
                    {dogMeta.label}
                  </span>
                </div>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-ink-700">
                  {dogNote ||
                    (dogMeta.isSafe
                      ? `${subjectName} is generally low-risk for dogs when used normally—still scan exact scented or flavored SKUs for hidden irritants or Birch Sugar (Xylitol).`
                      : `Dogs are frequently exposed through paw licking, floor residue, or chewing packaging. Avoid direct contact with ${subjectName} and ventilate rooms thoroughly.`)}
                </p>
              </>
            )}

            {species === "both" && (
              <>
                <p className="text-sm font-bold text-ink-900">
                  Quick Safety Snapshot · {subjectName}
                </p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <div className="rounded-lg border border-white/80 bg-white/80 px-3 py-2">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-ink-500">
                      For Cats
                    </span>
                    <p className="mt-0.5 text-xs font-bold text-ink-900">{catMeta.label}</p>
                  </div>
                  <div className="rounded-lg border border-white/80 bg-white/80 px-3 py-2">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-ink-500">
                      For Dogs
                    </span>
                    <p className="mt-0.5 text-xs font-bold text-ink-900">{dogMeta.label}</p>
                  </div>
                </div>
              </>
            )}

            <div className="mt-3 flex flex-wrap gap-2">
              {showShopJump && (
                <a
                  href="#safer-alternatives"
                  className="inline-flex items-center gap-1.5 rounded-full bg-sage-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sage-700 transition"
                >
                  Jump to Pet-Safe Swaps
                  <ArrowDown className="h-3.5 w-3.5" />
                </a>
              )}
              <Link
                href="/#scanner"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#cfe2d7] bg-white px-3.5 py-1.5 text-xs font-semibold text-ink-800 hover:border-sage-600 transition"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Scan Exact Bottle Label
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
