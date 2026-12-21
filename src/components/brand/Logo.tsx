import Image from "next/image";
import { cn } from "@/lib/utils";

/** Official HEMORELAY brand colours (Medical Red, Deep Navy, White). */
export const BRAND_COLORS = {
  red: "#D7193F",
  navy: "#172B4D",
  white: "#FFFFFF",
} as const;

/** Folder that holds every official brand asset (SVGs + PNG/PWA icon set). */
export const BRAND_ASSET_BASE = "/images/brand";

type LogoVariant = "full" | "horizontal" | "emblem";

interface LogoAsset {
  src: string;
  width: number;
  height: number;
  alt: string;
}

/**
 * Native aspect ratios come straight from each SVG viewBox so the browser
 * reserves the exact box before paint (no layout shift).
 */
const LOGO_ASSETS: Record<LogoVariant, LogoAsset> = {
  full: {
    src: `${BRAND_ASSET_BASE}/hemorelay-primary.svg`,
    width: 1426,
    height: 920,
    alt: "HEMORELAY — Blood Donation & Donor Management System. Connecting Donors. Delivering Hope.",
  },
  horizontal: {
    src: `${BRAND_ASSET_BASE}/hemorelay-horizontal.svg`,
    width: 1180,
    height: 320,
    alt: "HEMORELAY — Blood Donation & Donor Management System",
  },
  emblem: {
    src: `${BRAND_ASSET_BASE}/hemorelay-icon.svg`,
    width: 480,
    height: 566,
    alt: "HEMORELAY emblem",
  },
};

export interface LogoProps {
  variant?: LogoVariant;
  /** Sizing utilities only (e.g. `h-10 w-auto`). Aspect ratio is always preserved by the asset itself. */
  className?: string;
  priority?: boolean;
  /** Use when a visible brand name already sits next to the mark. */
  decorative?: boolean;
}

/**
 * Official HEMORELAY logo. Vector sources live in `public/images/brand/` and
 * keep their native proportions — size them with one dimension (`h-* w-auto`
 * or `w-* h-auto`) and never force both width and height.
 *
 * SVGs are served unoptimized so the browser gets the crisp vector directly.
 */
export function Logo({
  variant = "horizontal",
  className,
  priority = false,
  decorative = false,
}: LogoProps) {
  const asset = LOGO_ASSETS[variant];
  return (
    <Image
      src={asset.src}
      alt={decorative ? "" : asset.alt}
      width={asset.width}
      height={asset.height}
      priority={priority}
      unoptimized
      draggable={false}
      className={cn("select-none object-contain", className)}
    />
  );
}
