import { BRAND_CONFIG } from "@/config/brand";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES = {
  sm: { box: "h-7 w-7 rounded-lg", text: "text-base" },
  md: { box: "h-8 w-8 rounded-xl", text: "text-lg" },
  lg: { box: "h-9 w-9 rounded-xl", text: "text-xl" },
} as const;

export function BrandLogo({ size = "md", className = "" }: BrandLogoProps) {
  const styles = SIZE_CLASSES[size];

  return (
    <span className={`inline-flex items-center gap-2 font-bold tracking-tight text-emerald-900 ${styles.text} ${className}`}>
      <span
        className={`inline-flex shrink-0 items-center justify-center bg-emerald-800 shadow-xs ${styles.box}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-4/6 w-4/6" fill="none">
          <path
            d="M4.5 5.5h15l1.1 3.9a2.2 2.2 0 0 1-2.1 2.8 2.1 2.1 0 0 1-1.9-1.1 2.1 2.1 0 0 1-3.7 0 2.1 2.1 0 0 1-3.8 0 2.1 2.1 0 0 1-1.9 1.1 2.2 2.2 0 0 1-2.1-2.8l1.4-3.9Z"
            fill="#10B981"
          />
          <path
            d="M5.5 14v4.5a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V14"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span>{BRAND_CONFIG.name}</span>
    </span>
  );
}
