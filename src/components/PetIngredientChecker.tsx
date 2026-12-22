"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Cat,
  CheckCircle2,
  ClipboardPaste,
  Dog,
  Download,
  PawPrint,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  HelpCircle,
} from "lucide-react";
import { EmergencyNotice } from "@/components/EmergencyNotice";
import { getAbsentLabel, getVerdictHeadline } from "@/lib/verdict";
import { INGREDIENTS, SAMPLE_PET_PRESETS } from "@/lib/data";
import { parsePetIngredientList } from "@/lib/pet-parser";
import { SaferAlternativesBox } from "@/components/SaferAlternativesBox";
import { RiskBadge } from "@/components/StatusBadges";
import type { PetParseResult, SpeciesMode } from "@/types";

function downloadShareCard(result: PetParseResult, productLabel: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 720;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = "#F7FAF8";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const accent =
    result.verdict === "toxic"
      ? "#C93848"
      : result.verdict === "caution"
      ? "#C57B20"
      : result.verdict === "unknown"
      ? "#475569"
      : "#1C6349";
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, canvas.width, 18);

  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = "#DCEAE2";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(54, 60, 972, 600, 28);
  ctx.fill();
  ctx.stroke();

  const speciesTitle =
    result.species === "cat"
      ? "Cats Only"
      : result.species === "dog"
      ? "Dogs Only"
      : "Cats & Dogs";

  ctx.fillStyle = "#1C6349";
  ctx.font = "bold 28px Georgia, serif";
  ctx.fillText(`PetCheck · Ingredient Safety Report (${speciesTitle})`, 100, 126);

  const verdictText = getVerdictHeadline(result);

  ctx.fillStyle = accent;
  ctx.font = "bold 35px Inter, sans-serif";
  ctx.fillText(verdictText, 100, 195);

  if (productLabel.trim()) {
    ctx.fillStyle = "#3C4B44";
    ctx.font = "600 22px Inter, sans-serif";
    ctx.fillText(`Product: ${productLabel.trim().slice(0, 62)}`, 100, 240);
  }

  const absent = getAbsentLabel(result);
  const allRecognized = result.unrecognizedTokens.length === 0;
  const pills = [
    {
      label: `Minoxidil: ${result.hasMinoxidil ? "FATAL RISK" : absent}`,
      bad: result.hasMinoxidil,
    },
    {
      label: `Xylitol / Birch Sugar: ${result.hasXylitol ? "DETECTED" : absent}`,
      bad: result.hasXylitol,
    },
    {
      label: `Essential Oils / Terpenes: ${result.hasEssentialOilRisk ? "FLAGGED" : absent}`,
      bad: result.hasEssentialOilRisk,
    },
    {
      label: `Quats / Phenols / Pest: ${result.hasPermethrinOrCleanerRisk ? "FLAGGED" : absent}`,
      bad: result.hasPermethrinOrCleanerRisk,
    },
  ];

  pills.forEach((pill, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 100 + col * 440;
    const y = 278 + row * 72;
    ctx.fillStyle = pill.bad ? "#FFF1F2" : allRecognized ? "#F0FBF5" : "#F1F5F9";
    ctx.strokeStyle = pill.bad ? "#FECDD3" : allRecognized ? "#A7F3D0" : "#CBD5E1";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, 415, 54, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pill.bad ? "#9F1239" : allRecognized ? "#065F46" : "#334155";
    ctx.font = "bold 20px Inter, sans-serif";
    ctx.fillText(pill.label, x + 20, y + 34);
  });

  ctx.fillStyle = "#17201C";
  ctx.font = "bold 22px Inter, sans-serif";
  ctx.fillText("Key Flagged Items:", 100, 466);

  const flagged = [...result.toxicMatches, ...result.cautionMatches].slice(0, 3);
  if (flagged.length === 0) {
    ctx.fillStyle = allRecognized ? "#1C6349" : "#334155";
    ctx.font = "20px Inter, sans-serif";
    ctx.fillText(
      allRecognized
        ? `• None. All ${result.totalTokens} items are on our low-concern list.`
        : "• None matched, but unlisted items below have not been checked.",
      100,
      506
    );
  } else {
    flagged.forEach((m, idx) => {
      ctx.fillStyle = m.effectiveRisk === "toxic" ? "#BE123C" : "#B45309";
      ctx.font = "600 20px Inter, sans-serif";
      ctx.fillText(
        `• ${m.ingredient.commonName} (${m.ingredient.category}) — ${
          m.effectiveRisk === "toxic" ? "Toxic / Avoid" : "Caution"
        }`,
        100,
        506 + idx * 32
      );
    });
  }

  if (!allRecognized) {
    ctx.fillStyle = "#334155";
    ctx.font = "600 20px Inter, sans-serif";
    ctx.fillText(
      `${result.unrecognizedTokens.length} of ${result.totalTokens} items are not in our database. Unlisted does not mean safe.`,
      100,
      602
    );
  }

  ctx.fillStyle = "#63746C";
  ctx.font = "18px Inter, sans-serif";
  ctx.fillText(
    "Scanned locally at pet.neatchecks.com · Emergency: ASPCA 888-426-4435",
    100,
    632
  );

  const link = document.createElement("a");
  link.download = "petcheck-safety-report.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export function PetIngredientChecker() {
  const [species, setSpecies] = useState<SpeciesMode>("both");
  const [input, setInput] = useState(SAMPLE_PET_PRESETS[0].ingredients);
  const [productName, setProductName] = useState(SAMPLE_PET_PRESETS[0].label);
  const [hasScanned, setHasScanned] = useState(true);

  const result = useMemo(() => {
    if (!hasScanned || !input.trim()) return null;
    return parsePetIngredientList(input, INGREDIENTS, species);
  }, [input, hasScanned, species]);

  // A sample's name must not end up on the share card of someone's own label.
  const changeInput = (text: string) => {
    setInput(text);
    if (SAMPLE_PET_PRESETS.some((preset) => preset.label === productName)) {
      setProductName("");
    }
  };

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        changeInput(text);
        setHasScanned(true);
      }
    } catch {
      // Clipboard blocked
    }
  };

  // Green only when nothing on the label is left unchecked.
  const absentClass =
    result && result.unrecognizedTokens.length === 0
      ? "border-emerald-200 bg-white/80 text-emerald-800"
      : "border-slate-200 bg-white/80 text-ink-700";

  return (
    <section id="scanner" className="scroll-mt-24">
      <div className="soft-card rounded-3xl p-5 sm:p-8">
        {/* Species Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#e8f2ec]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sage-700">
              1. Who lives in your home?
            </p>
            <div className="mt-2 inline-flex rounded-2xl border border-[#d4e6dc] bg-[#f2f8f4] p-1">
              {[
                { id: "both" as const, label: "Cats & Dogs", icon: PawPrint },
                { id: "cat" as const, label: "Cats Only", icon: Cat },
                { id: "dog" as const, label: "Dogs Only", icon: Dog },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSpecies(id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    species === id
                      ? "bg-sage-600 text-white shadow-sm"
                      : "text-ink-700 hover:text-sage-800"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePasteClipboard}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#d6e7dd] bg-white px-3 py-1.5 text-xs font-medium text-ink-700 hover:bg-sage-50 transition"
            >
              <ClipboardPaste className="h-3.5 w-3.5" />
              Paste
            </button>
            <button
              type="button"
              onClick={() => {
                setInput("");
                setProductName("");
                setHasScanned(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#d6e7dd] bg-white px-3 py-1.5 text-xs font-medium text-ink-500 hover:text-ink-900 transition"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>
        </div>

        {/* Preset Examples */}
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
            Try a Real Household Example
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {SAMPLE_PET_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setSpecies(preset.species);
                  setInput(preset.ingredients);
                  setProductName(preset.label);
                  setHasScanned(true);
                }}
                className="rounded-full border border-[#d6e7dd] bg-sage-50/70 px-3 py-1.5 text-xs font-medium text-ink-700 hover:border-sage-600 hover:text-sage-800 transition"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Optional Product Label */}
        <div className="mt-4">
          <label
            htmlFor="product-name"
            className="block text-xs font-medium text-ink-500 mb-1.5"
          >
            Optional: Product / Brand Name (shown on your downloadable report card)
          </label>
          <input
            id="product-name"
            type="text"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            placeholder="e.g. Mrs. Meyer's Lavender Cleaner, Hair Serum, or Keto Peanut Butter"
            className="w-full rounded-xl border border-[#d6e7dd] bg-[#f7faf8] px-3.5 py-2 text-sm text-ink-900 placeholder:text-ink-500/60 focus:border-sage-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-100"
          />
        </div>

        {/* Main Ingredient Textarea */}
        <div className="mt-4">
          <label
            htmlFor="pet-inci-input"
            className="block text-sm font-semibold text-ink-900 mb-1.5"
          >
            2. Paste Any Skincare, Cleaner, Candle, Diffuser, or Snack Ingredient List
          </label>
          <textarea
            id="pet-inci-input"
            rows={5}
            value={input}
            onChange={(e) => {
              changeInput(e.target.value);
              setHasScanned(true);
            }}
            placeholder="Paste ingredients from Amazon, product labels, or SDS sheets (e.g. Water, Minoxidil, Birch Sugar, Melaleuca Alternifolia Oil, Alkyl Dimethyl Benzyl Ammonium Chloride)..."
            className="w-full rounded-2xl border border-[#d6e7dd] bg-[#f7faf8] p-4 text-sm leading-relaxed text-ink-900 placeholder:text-ink-500/60 focus:border-sage-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-100"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-ink-500">
            100% local in your browser. Catches hidden aliases like{" "}
            <strong className="text-ink-700">Birch Sugar (Xylitol)</strong> &amp; separates{" "}
            <strong className="text-ink-700">Green Tea vs. Tea Tree Oil</strong>.
          </p>
          <button
            type="button"
            onClick={() => setHasScanned(true)}
            className="inline-flex items-center gap-2 rounded-full bg-sage-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sage-700 transition"
          >
            <Sparkles className="h-4 w-4" />
            Check Pet Safety
          </button>
        </div>

        {/* Results Panel */}
        {result && (
          <div className="mt-8 space-y-6 border-t border-[#e8f2ec] pt-7">
            <div
              className={`rounded-2xl border p-5 ${
                result.verdict === "toxic"
                  ? "border-rose-200 bg-rose-50/80"
                  : result.verdict === "caution"
                  ? "border-amber-200 bg-amber-50/80"
                  : result.verdict === "unknown"
                  ? "border-slate-300 bg-slate-50"
                  : "border-emerald-200 bg-emerald-50/80"
              }`}
              data-testid="verdict"
              data-verdict={result.verdict}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  {result.verdict === "toxic" ? (
                    <ShieldAlert className="h-6 w-6 shrink-0 text-rose-700 mt-0.5" />
                  ) : result.verdict === "caution" ? (
                    <AlertTriangle className="h-6 w-6 shrink-0 text-amber-700 mt-0.5" />
                  ) : result.verdict === "unknown" ? (
                    <HelpCircle className="h-6 w-6 shrink-0 text-slate-600 mt-0.5" />
                  ) : (
                    <ShieldCheck className="h-6 w-6 shrink-0 text-emerald-700 mt-0.5" />
                  )}
                  <div>
                    <h2
                      className={`text-lg font-bold ${
                        result.verdict === "toxic"
                          ? "text-rose-900"
                          : result.verdict === "caution"
                          ? "text-amber-900"
                          : result.verdict === "unknown"
                          ? "text-slate-900"
                          : "text-emerald-900"
                      }`}
                    >
                      {getVerdictHeadline(result)}
                    </h2>
                    <p className="mt-1 text-sm text-ink-700">
                      Scanned <strong>{result.totalTokens}</strong> items:{" "}
                      <strong className="text-rose-700">
                        {result.toxicMatches.length} Toxic / Avoid
                      </strong>
                      {" · "}
                      <strong className="text-amber-700">
                        {result.cautionMatches.length} Caution
                      </strong>
                      {" · "}
                      <strong className="text-emerald-700">
                        {result.safeMatches.length} Low-Concern
                      </strong>
                      {result.unrecognizedTokens.length > 0 &&
                        ` · ${result.unrecognizedTokens.length} Unlisted`}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => downloadShareCard(result, productName)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#cfe2d7] bg-white px-3.5 py-2 text-xs font-semibold text-ink-900 shadow-sm hover:bg-sage-50 transition"
                >
                  <Download className="h-3.5 w-3.5 text-sage-700" />
                  Save Share Card (PNG)
                </button>
              </div>

              {/* 4 Quick Risk Checkboxes */}
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                    result.hasMinoxidil
                      ? "border-rose-300 bg-white text-rose-800"
                      : absentClass
                  }`}
                >
                  Minoxidil: {result.hasMinoxidil ? "FATAL RISK" : getAbsentLabel(result)}
                </div>
                <div
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                    result.hasXylitol
                      ? "border-rose-300 bg-white text-rose-800"
                      : absentClass
                  }`}
                >
                  Xylitol / Birch Sugar: {result.hasXylitol ? "DETECTED" : getAbsentLabel(result)}
                </div>
                <div
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                    result.hasEssentialOilRisk
                      ? "border-rose-300 bg-white text-rose-800"
                      : absentClass
                  }`}
                >
                  Essential Oils: {result.hasEssentialOilRisk ? "FLAGGED" : getAbsentLabel(result)}
                </div>
                <div
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                    result.hasPermethrinOrCleanerRisk
                      ? "border-rose-300 bg-white text-rose-800"
                      : absentClass
                  }`}
                >
                  Quats / Phenols: {result.hasPermethrinOrCleanerRisk ? "FLAGGED" : getAbsentLabel(result)}
                </div>
              </div>
            </div>

            {result.verdict !== "clean" && <EmergencyNotice />}

            {/* Toxic Matches */}
            {result.toxicMatches.length > 0 && (
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-rose-800 mb-3">
                  Toxic / Avoid Ingredients ({result.toxicMatches.length})
                </h3>
                <div className="grid gap-3">
                  {result.toxicMatches.map(({ ingredient, rawToken, matchedBy }) => (
                    <div
                      key={ingredient.slug}
                      className="rounded-2xl border border-rose-200 bg-white p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/ingredients/${ingredient.slug}/`}
                            className="text-base font-bold text-ink-900 hover:text-sage-700 underline decoration-rose-200 underline-offset-4"
                          >
                            {ingredient.commonName}
                          </Link>
                          <RiskBadge level={ingredient.catRisk} prefix="Cats" />
                          <RiskBadge level={ingredient.dogRisk} prefix="Dogs" />
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-ink-700">
                            {ingredient.category}
                          </span>
                        </div>
                        <span className="text-[11px] text-ink-500">
                          Matched “{rawToken}” ({matchedBy.toUpperCase()})
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-ink-700">{ingredient.summary}</p>
                      <p className="mt-1.5 text-xs text-ink-500">
                        <strong className="text-ink-700">Exposure routes:</strong>{" "}
                        {ingredient.exposureRoutes.join(" · ")}
                      </p>
                      {ingredient.saferAlternatives.length > 0 && (
                        <p className="mt-1.5 text-xs text-emerald-800">
                          <strong>Safer switch:</strong>{" "}
                          {ingredient.saferAlternatives.join("; ")}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Caution Matches */}
            {result.cautionMatches.length > 0 && (
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-amber-800 mb-3">
                  Caution / Exposure-Dependent ({result.cautionMatches.length})
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {result.cautionMatches.map(({ ingredient, rawToken }) => (
                    <div
                      key={ingredient.slug}
                      className="rounded-2xl border border-amber-200 bg-amber-50/30 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <Link
                          href={`/ingredients/${ingredient.slug}/`}
                          className="font-bold text-sm text-ink-900 hover:text-sage-700"
                        >
                          {ingredient.commonName}
                        </Link>
                        <div className="flex gap-1">
                          <RiskBadge level={ingredient.catRisk} prefix="Cat" />
                          <RiskBadge level={ingredient.dogRisk} prefix="Dog" />
                        </div>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-ink-700">
                        {ingredient.summary}
                      </p>
                      <p className="mt-1 text-[11px] text-ink-500">Matched: {rawToken}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Safe Matches */}
            {result.safeMatches.length > 0 && (
              <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/30 p-4">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" />
                  Recognized Low-Concern Ingredients ({result.safeMatches.length})
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {result.safeMatches.map(({ ingredient }) => (
                    <Link
                      key={ingredient.slug}
                      href={`/ingredients/${ingredient.slug}/`}
                      className="rounded-full border border-emerald-200 bg-white px-2.5 py-1 text-xs font-medium text-emerald-900 hover:border-emerald-500 transition"
                    >
                      {ingredient.commonName}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Unrecognized Tokens */}
            {result.unrecognizedTokens.length > 0 && (
              <div className="rounded-2xl border border-[#e1ede6] bg-[#f7faf8] p-4">
                <p className="text-xs font-semibold text-ink-700">
                  Not in Our Database ({result.unrecognizedTokens.length})
                </p>
                <p className="mt-1 text-xs text-ink-500">
                  We have no safety information on these items. Unlisted does not mean safe, so ask your
                  vet or a poison line if your pet ate any:{" "}
                  <span className="text-ink-700">{result.unrecognizedTokens.join(", ")}</span>
                </p>
              </div>
            )}

            {/* Safer Alternatives Monetization Card */}
            {(result.hasEssentialOilRisk || result.hasPermethrinOrCleanerRisk) && (
              <SaferAlternativesBox
                eyebrow="Compare Alternatives"
                heading="Fragrance-Free Cleaners & Household Picks"
                subtitle="Avoid essential oil sprays, quats, and phenols on floors where pets groom their paws. These options are sold without added fragrance."
                maxItems={3}
                compact
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}
