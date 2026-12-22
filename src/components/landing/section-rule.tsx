export function SectionRule({ label }: { label: string }) {
  return (
    <div className="mb-[clamp(3rem,6vw,5rem)] flex items-center gap-6">
      <hr className="flex-1 border-none border-t border-t-[color:var(--color-cornflower)] opacity-35" />
      <h2
        className="whitespace-nowrap font-serif text-[length:clamp(1rem,0.95rem+0.25vw,1.125rem)] font-[500] tracking-[0.14em] text-[color:var(--color-cornflower)]"
        style={{ fontVariant: "small-caps", opacity: 0.7 }}
      >
        {label}
      </h2>
      <hr className="flex-1 border-none border-t border-t-[color:var(--color-cornflower)] opacity-35" />
    </div>
  );
}
