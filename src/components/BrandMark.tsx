type Props = {
  size?: "sm" | "md" | "lg";
  invert?: boolean;
  className?: string;
};

/** Wattlebird Airways is a made-up airline, just for this demo. */
export function BrandMark({ size = "md", invert = false, className = "" }: Props) {
  const h = size === "lg" ? "h-12" : size === "sm" ? "h-6" : "h-9";
  return (
    <svg viewBox="0 0 236 44" role="img" aria-label="Wattlebird Airways" className={`${h} w-auto ${className}`}>
      <circle cx="22" cy="22" r="21" fill="var(--va-red)" />
      <path d="M7 27c6-1 10-5 13-10 2-4 6-6 10-5l7 3-6 2c0 8-5 14-13 15-5 1-9-1-11-5Z" fill="#fff" />
      <path d="M14 25c5 1 9-1 12-6" fill="none" stroke="var(--va-red)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="29.5" cy="15.6" r="1.4" fill="var(--va-ink)" />
      <text x="52" y="22" fontFamily="Sora, Inter, sans-serif" fontWeight="700" fontSize="21" letterSpacing="-0.4" fill={invert ? "#fff" : "var(--va-ink)"}>Wattlebird</text>
      <text x="53" y="38" fontFamily="Inter, sans-serif" fontWeight="500" fontSize="12" letterSpacing="4.6" fill={invert ? "rgba(255,255,255,.75)" : "var(--va-ink)"} opacity={invert ? 1 : 0.7}>AIRWAYS</text>
    </svg>
  );
}
