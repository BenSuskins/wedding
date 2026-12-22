import Link from "next/link";

const links = [
  { href: "#the-day", label: "The Day" },
  { href: "#venues", label: "Venues" },
  { href: "#travel", label: "Travel" },
  { href: "#faq", label: "FAQs" },
];

export function SiteNav({ logoText }: { logoText: string }) {
  return (
    <nav
      aria-label="Site navigation"
      className="fixed left-0 right-0 top-0 z-[100] flex items-center justify-between px-[clamp(1.5rem,5vw,4rem)] pb-12 pt-5"
      style={{
        background:
          "linear-gradient(to bottom, rgba(246,241,231,0.96) 0%, rgba(246,241,231,0) 100%)",
        backdropFilter: "blur(3px)",
        WebkitBackdropFilter: "blur(3px)",
      }}
    >
      <Link
        href="#"
        aria-label="Return to top"
        className="font-serif text-[length:clamp(1.2rem,1.1rem+0.5vw,1.5rem)] italic font-[400] tracking-[0.04em] text-[color:var(--color-ink)] no-underline"
      >
        {logoText}
      </Link>
      <ul className="hidden list-none gap-8 sm:flex">
        {links.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              className="text-[length:clamp(0.75rem,0.7rem+0.25vw,0.875rem)] font-[500] tracking-[0.1em] text-[color:var(--color-ink)] no-underline opacity-70 transition-opacity hover:opacity-100"
              style={{ fontVariant: "small-caps" }}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
