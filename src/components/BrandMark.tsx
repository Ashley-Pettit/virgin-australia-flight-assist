import logoUrl from "@/assets/virgin-australia-logo.png";

type Props = {
  size?: "sm" | "md" | "lg";
  invert?: boolean;
  className?: string;
};

export function BrandMark({ size = "md", invert = false, className = "" }: Props) {
  const h = size === "lg" ? "h-12" : size === "sm" ? "h-6" : "h-9";
  return (
    <img
      src={logoUrl}
      alt="Virgin Australia"
      className={`${h} w-auto object-contain ${invert ? "brightness-0 invert" : ""} ${className}`}
    />
  );
}
