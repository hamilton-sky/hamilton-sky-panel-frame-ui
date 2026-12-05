import type { LucideIcon } from "lucide-react";

/** The sizes an Icon comes in, in px; a number is used as is. */
export const iconSizes = { sm: 14, md: 16, lg: 20, xl: 32 } as const;

export type IconSize = keyof typeof iconSizes | number;

/** One of Lucide's icons, as `lucide-react` exports it (`import { Calendar } from "lucide-react"`). */
export type IconGlyph = LucideIcon;

export type IconProps = {
  /** The glyph to draw. Import only the ones you use, so the bundle keeps only them. */
  icon: IconGlyph;
  /** Default `md` (16px), which sits on one line with 13px button text. */
  size?: IconSize;
  /**
   * Names a meaningful icon (role="img"). Left out, the icon is decoration and hidden from assistive technology, which
   * is right whenever text beside it already says the same thing.
   */
  label?: string;
  className?: string;
};

/**
 * A Lucide icon drawn in the current text color, sized to the panel-frame type scale. Decorative unless it has a
 * `label`. Lucide is ISC licensed (see THIRD_PARTY_NOTICES.md).
 */
export function Icon({
  icon: Glyph,
  size = "md",
  label,
  className = "",
}: IconProps) {
  const px = typeof size === "number" ? size : iconSizes[size];
  const named = label !== undefined && label !== "";
  return (
    <Glyph
      aria-hidden={named ? undefined : true}
      aria-label={named ? label : undefined}
      className={`pf-icon ${className}`.trim()}
      focusable="false"
      height={px}
      role={named ? "img" : undefined}
      strokeWidth={2}
      width={px}
    />
  );
}
