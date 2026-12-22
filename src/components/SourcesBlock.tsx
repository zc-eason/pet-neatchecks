import type { SourceLink } from "@/types";

export function SourcesBlock({
  sources,
  checkedAt,
  unverifiedNote = "We have not matched this page to a veterinary source yet. Treat it as a starting point and ask your vet.",
}: {
  sources?: SourceLink[];
  checkedAt?: string;
  unverifiedNote?: string;
}) {
  const verified = sources && sources.length > 0;
  return (
    <div className="mt-6 rounded-2xl border border-[#e1ede6] bg-white p-5" data-testid="sources">
      <h2 className="text-sm font-bold uppercase tracking-wider text-ink-900">
        {verified ? "Sources" : "Not Verified"}
      </h2>
      {verified ? (
        <>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-700">
            {sources.map(({ title, url }) => (
              <li key={url}>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-sage-700 underline hover:text-sage-800"
                >
                  {title}
                </a>
              </li>
            ))}
          </ul>
          {checkedAt && (
            <p className="mt-2 text-xs text-ink-500">
              Links last checked {checkedAt}. Not reviewed by a veterinarian.
            </p>
          )}
        </>
      ) : (
        <p className="mt-2 text-sm text-ink-700">{unverifiedNote}</p>
      )}
    </div>
  );
}
