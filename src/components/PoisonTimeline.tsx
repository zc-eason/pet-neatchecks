import Link from "next/link";

export interface PoisonTimelineRow {
  name: string;
  pet: string;
  /** When the signs in `then` usually show, as the source states it. */
  time: string;
  then: string;
  /** Our page about it, if there is one. */
  path?: string;
}

export function PoisonTimeline({ rows }: { rows: PoisonTimelineRow[] }) {
  return (
    <ol className="mt-4 divide-y divide-sage-200 rounded-2xl border border-sage-200 bg-white">
      {rows.map((r) => (
        <li key={r.name} className="grid gap-1 p-4 sm:grid-cols-[11rem_1fr] sm:gap-5">
          <p className="font-serif text-2xl font-bold leading-tight text-rose-800">{r.time}</p>
          <div>
            <p className="text-sm font-bold text-ink-900 sm:text-base">
              {r.path ? (
                <Link href={r.path} className="underline decoration-sage-300 underline-offset-2 hover:text-sage-700">
                  {r.name}
                </Link>
              ) : (
                r.name
              )}{" "}
              <span className="font-normal text-ink-500">({r.pet})</span>
            </p>
            <p className="mt-0.5 text-sm leading-relaxed text-ink-700">{r.then}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
