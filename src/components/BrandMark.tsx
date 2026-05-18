import logoUrl from "@/assets/virgin-australia-logo.png";

type Props = {
  size?: "sm" | "md" | "lg";
  invert?: boolean;
  className?: string;
};

export function BrandMark({ size = "md", invert = false, className = "" }: Props) {
  const h = size === "lg" ? "h-12" : size === "sm" ? "h-6" : "h-9";
  const textSize = size === "lg" ? "text-3xl" : size === "sm" ? "text-base" : "text-2xl";

  if (invert) {
    // Reversed treatment for dark backgrounds: keep the red swoosh, render
    // "australia" as white type so it stays legible.
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <img
          src={logoUrl}
          alt="Virgin Australia"
          className={`${h} w-auto object-cover object-left`}
          style={{ aspectRatio: "1 / 1" }}
        />
        <span
          className={`font-display ${textSize} font-light leading-none tracking-tight text-white`}
        >
          australia
        </span>
      </div>
    );
  }

  return (
    <img
      src={logoUrl}
      alt="Virgin Australia"
      className={`${h} w-auto object-contain ${className}`}
    />
  );
}
