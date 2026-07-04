"use client";

import { Glass, type GlassOptics } from "@samasante/liquid-glass";
import type { ComponentProps } from "react";

import { usePageTheme } from "@/lib/theme/page-theme-context";

type LiquidGlassVariant = "primary" | "secondary" | "background";

/**
 * Rainy-glass optics per depth tier. Derived from the library's MATERIAL_OPTICS
 * default, eased for a dark rain scene so chrome reads as glass without
 * over-bending the streaked backdrop behind it. Each tier also carries a faint
 * translucent tint (slate-950) so the refraction reads through the glass rather
 * than washing out against the night-rain scenery.
 */
const RAINY_VARIANTS: Record<
  LiquidGlassVariant,
  { optics: Partial<GlassOptics>; tint: string }
> = {
  primary: {
    optics: {
      strength: 0.022,
      depth: 0.5,
      curvature: 0.22,
      bend: 0.3,
      bendWidth: 0.16,
      dispersion: 0.2,
      frost: 5,
      saturate: 1.2,
      sheen: 0.3,
      sheenWidth: 3,
      sheenFalloff: 1.5,
      glow: 0.1,
      glowSpread: 1,
      glowFalloff: 0.5,
      specular: 0.9,
      sheenAngle: 45,
      brightness: 0,
    },
    tint: "rgba(2, 6, 23, 0.18)",
  },
  secondary: {
    optics: {
      strength: 0.017,
      depth: 0.45,
      curvature: 0.19,
      bend: 0.25,
      bendWidth: 0.15,
      dispersion: 0.16,
      frost: 4,
      saturate: 1.18,
      sheen: 0.24,
      sheenWidth: 3,
      sheenFalloff: 1.5,
      glow: 0.07,
      glowSpread: 1,
      glowFalloff: 0.5,
      specular: 0.7,
      sheenAngle: 45,
      brightness: 0,
    },
    tint: "rgba(2, 6, 23, 0.12)",
  },
  background: {
    optics: {
      strength: 0.012,
      depth: 0.4,
      curvature: 0.16,
      bend: 0.2,
      bendWidth: 0.14,
      dispersion: 0.12,
      frost: 3,
      saturate: 1.15,
      sheen: 0.18,
      sheenWidth: 2,
      sheenFalloff: 1.5,
      glow: 0.05,
      glowSpread: 1,
      glowFalloff: 0.5,
      specular: 0.5,
      sheenAngle: 45,
      brightness: 0,
    },
    tint: "rgba(2, 6, 23, 0.08)",
  },
};

type LiquidGlassProps = ComponentProps<"div"> & {
  /** Depth tier; only affects the rainy-glass refraction look. @default "primary" */
  variant?: LiquidGlassVariant;
  /** Optics overrides applied on top of the variant's defaults (rainy-glass only). */
  optics?: Partial<GlassOptics>;
};

/**
 * A glass surface that refracts the live page behind it under the rainy-glass
 * page theme (real refraction in Chrome/Edge; Safari/Firefox degrade to frost +
 * bright edge), and renders a plain passthrough div otherwise.
 *
 * Architecture: component liquid-glass (refraction) + page frosted-glass (rain
 * scene) compose the rainy-glass theme. Other themes skip the library entirely,
 * avoiding its per-element measurement + displacement-map cost.
 *
 * Under rainy-glass the surface gets a fixed translucent tint (the variant's
 * `tint`) so refraction shows through; the `className` you pass is the plain
 * background for every other theme, so write classes that read as a normal
 * frosted surface there (e.g. `bg-background/80 backdrop-blur-xl`).
 */
export function LiquidGlass({
  className,
  children,
  variant = "primary",
  optics,
  style,
  ...props
}: LiquidGlassProps) {
  const { pageTheme } = usePageTheme();

  if (pageTheme !== "rainy-glass") {
    return (
      <div className={className} style={style} {...props}>
        {children}
      </div>
    );
  }

  const variantConfig = RAINY_VARIANTS[variant];

  return (
    <Glass
      // Subtle hairline ring picks out the bezel against the dark rain scene;
      // `ring-white/8` reads as a faint specular edge, complementing the
      // library's own internal `sheen` highlight without doubling it up.
      className={`ring-1 ring-inset ring-white/10 ${className ?? ""}`}
      style={{ backgroundColor: variantConfig.tint, ...style }}
      optics={{ ...variantConfig.optics, ...optics }}
      {...(props as ComponentProps<typeof Glass>)}
    >
      {/* Material mode needs non-null children; an empty fragment satisfies that
          for pure background layers without adding layout. */}
      {children ?? <></>}
    </Glass>
  );
}
