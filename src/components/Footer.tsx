import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[#e1ede6] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="font-serif text-lg font-bold text-ink-900">PetCheck</p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-500">
              Free, privacy-first cat and dog ingredient safety checker for household cleaners,
              candles, essential oils, human skincare/medications (like Minoxidil), and snacks
              (like hidden Birch Sugar / Xylitol).
            </p>
            <p className="mt-3 text-xs text-ink-500">
              100% browser-based · No signup required · Educational tool—in a poisoning emergency,
              call ASPCA Poison Control (888-426-4435) or your emergency vet immediately.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
              Explore
            </p>
            <ul className="mt-3 space-y-2 text-sm text-ink-700">
              <li>
                <Link href="/" className="hover:text-sage-700">
                  Cat &amp; Dog Label Scanner
                </Link>
              </li>
              <li>
                <Link href="/brands/" className="hover:text-sage-700">
                  Household &amp; Skincare Directory
                </Link>
              </li>
              <li>
                <Link href="/ingredients/" className="hover:text-sage-700">
                  Pet Toxin &amp; Ingredient Index
                </Link>
              </li>
              <li>
                <Link
                  href="/guides/cat-safe-vs-toxic-essential-oils-guide/"
                  className="hover:text-sage-700"
                >
                  Essential Oils &amp; Cats Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/guides/minoxidil-cat-safety-skincare-guide/"
                  className="hover:text-sage-700"
                >
                  Minoxidil &amp; Skincare Safety
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
              Trust &amp; Legal
            </p>
            <ul className="mt-3 space-y-2 text-sm text-ink-700">
              <li>
                <Link href="/about/" className="hover:text-sage-700">
                  About &amp; Methodology
                </Link>
              </li>
              <li>
                <Link href="/disclaimer/" className="hover:text-sage-700">
                  Veterinary &amp; Affiliate Disclaimer
                </Link>
              </li>
              <li>
                <Link href="/privacy/" className="hover:text-sage-700">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <a
                  href="mailto:hello@neatchecks.com?subject=PetCheck%20Ingredient%20Update"
                  className="hover:text-sage-700"
                >
                  Submit Product / Label Update
                </a>
              </li>
              <li>
                <a
                  href="https://gel.neatchecks.com/"
                  className="hover:text-sage-700"
                >
                  Sister Tool: GelCheck (Nail Safety)
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-[#e8f2ec] pt-6 text-xs text-ink-500 flex flex-col sm:flex-row justify-between gap-2">
          <p>
            © {new Date().getFullYear()} PetCheck · Part of NeatChecks.com ·{" "}
            <Link
              href="/disclaimer/#affiliate-disclosure"
              className="underline hover:text-sage-700"
            >
              Affiliate Disclosure
            </Link>
          </p>
          <p>
            Always verify physical product labels and consult a licensed veterinarian for exposure
            advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
