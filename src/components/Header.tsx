import Link from "next/link";
import { PawPrint } from "lucide-react";

const navItems = [
  { href: "/", label: "Toxicity Scanner" },
  { href: "/brands/", label: "Brand Directory" },
  { href: "/ingredients/", label: "Toxins & Ingredients" },
  { href: "/guides/", label: "Safety Guides" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#e1ede6] bg-[#f7faf8]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-600 text-white shadow-sm transition group-hover:bg-sage-700">
            <PawPrint className="h-4 w-4" />
          </span>
          <div>
            <span className="block font-serif text-lg font-bold tracking-tight text-ink-900 leading-none">
              PetCheck
            </span>
            <span className="block text-[11px] font-medium text-ink-500 mt-0.5">
              Cat &amp; Dog Ingredient Scanner
            </span>
          </div>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden md:flex items-center gap-6"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-ink-700 hover:text-sage-700 transition"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <Link
          href="/#scanner"
          className="rounded-full bg-sage-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-sage-700 transition"
        >
          Scan Label
        </Link>
      </div>

      <div className="flex md:hidden items-center gap-4 overflow-x-auto border-t border-[#e7f1eb] px-4 py-2 text-xs font-medium text-ink-700">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="whitespace-nowrap hover:text-sage-700"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
