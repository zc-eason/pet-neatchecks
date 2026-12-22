import { Phone } from "lucide-react";

export const POISON_LINES = [
  { name: "ASPCA Animal Poison Control", phone: "888-426-4435" },
  { name: "Pet Poison Helpline", phone: "855-764-7661" },
];

export function EmergencyNotice() {
  return (
    <div className="rounded-2xl border border-rose-200 bg-white p-4" data-testid="emergency">
      <p className="text-sm font-bold text-ink-900">
        Has your pet already eaten, licked or touched this? Call now. Do not wait for symptoms.
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {POISON_LINES.map(({ name, phone }) => (
          <a
            key={phone}
            href={`tel:+1${phone.replaceAll("-", "")}`}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-semibold text-rose-900 hover:border-rose-400"
          >
            <Phone className="h-4 w-4 shrink-0" />
            <span>
              {name}: <span className="whitespace-nowrap">{phone}</span>
            </span>
          </a>
        ))}
      </div>
      <p className="mt-2 text-xs text-ink-500">
        US lines; a consultation fee may apply. Elsewhere, call your nearest emergency vet.
      </p>
    </div>
  );
}
