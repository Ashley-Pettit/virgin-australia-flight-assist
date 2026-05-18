type Props = {
  size?: "sm" | "md" | "lg";
  invert?: boolean;
};

export function BrandMark({ size = "md", invert = false }: Props) {
  const scale = size === "lg" ? "text-4xl" : size === "sm" ? "text-xl" : "text-2xl";
  const sub = size === "lg" ? "text-xs" : "text-[10px]";
  return (
    <div className="flex flex-col items-start leading-none">
      <span
        className={`font-signature ${scale} -mb-0.5 ${
          invert ? "text-white" : "text-primary"
        }`}
        style={{ fontWeight: 700, letterSpacing: "-0.02em" }}
      >
        virgin
      </span>
      <span
        className={`${sub} font-semibold uppercase tracking-[0.32em] ${
          invert ? "text-white/80" : "text-foreground/70"
        }`}
      >
        australia
      </span>
    </div>
  );
}
