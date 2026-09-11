import Image from "next/image";
import { cn } from "@/lib/utils";

type MerilBrandLogoProps = {
  className?: string;
  size?: "sm" | "md" | "lg";
  priority?: boolean;
  /** No border/shadow frame — for navbar brand mark. */
  plain?: boolean;
};

const LOGO_SRC = "/meril-logo.jpg";

const SIZE_MAP = {
  sm: { className: "h-9 w-24", width: 96, height: 36 },
  md: { className: "h-11 w-28", width: 112, height: 44 },
  lg: { className: "h-12 w-30", width: 144, height: 56 },
} as const;

export function MerilBrandLogo({
  className,
  size = "md",
  priority = false,
  plain = false,
}: MerilBrandLogoProps) {
  const dimensions = SIZE_MAP[size];

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden",
        plain
          ? "bg-transparent"
          : "rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm",
        dimensions.className,
        className,
      )}
    >
      <Image
        src={LOGO_SRC}
        alt="Meril"
        width={dimensions.width}
        height={dimensions.height}
        className="h-full w-full object-contain"
        priority={priority}
      />
    </span>
  );
}
