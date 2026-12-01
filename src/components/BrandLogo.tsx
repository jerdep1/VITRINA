import { BRAND_CONFIG } from "@/config/brand";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES = {
  sm: { box: "h-7 w-7 rounded-lg", text: "text-base" },
  md: { box: "h-8 w-8 rounded-xl", text: "text-lg" },
  lg: { box: "h-10 w-10 rounded-xl", text: "text-xl" },
} as const;

export function BrandLogo({ size = "md", className = "" }: BrandLogoProps) {
  const styles = SIZE_CLASSES[size];

  return (
    <span
      className={`inline-flex items-center gap-2 font-bold tracking-tight text-[#065F46] ${styles.text} ${className}`}
      style={{ fontFamily: "var(--font-heading)" }}
    >
      <img
        src="/logo-vitrina.jpg"
        alt={BRAND_CONFIG.name}
        className={`shrink-0 object-cover border border-slate-200/80 shadow-xs ${styles.box}`}
      />
      <span>{BRAND_CONFIG.name}</span>
    </span>
  );
}
