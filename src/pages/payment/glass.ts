import type { PlanId } from "../../types/plans";

/** Same glass tokens as TemplateSelectionStep so payment screens match the portal. */
export const glass = {
  containerBg: "rgba(255, 255, 255, 0.5)",
  cardBg: "rgba(255, 255, 255, 0.78)",
  border: "1px solid rgba(255, 255, 255, 0.85)",
  backdropFilter: "blur(18px) saturate(140%)",
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  /** hairline used for dividers and unselected card outlines */
  hairline: "rgba(148, 163, 184, 0.28)",
  ink: "#0f172a",
  inkSoft: "#475569",
  inkMuted: "#64748b",
};

export interface TierTheme {
  /** main accent */
  c: string;
  /** translucent accent for chips, icon wells and shadows */
  soft: string;
  /** very light wash used as the selected-card background */
  tint: string;
  /** accent gradient for buttons, headers and borders */
  gradient: string;
  /** coloured glow under selected cards */
  glow: string;
}

/** One accent per plan: slate = Free, portal blue = Pro, network purple = Premium. */
export const TIER_THEME: Record<PlanId, TierTheme> = {
  free: {
    c: "#475569",
    soft: "rgba(100,116,139,.14)",
    tint: "rgba(241,245,249,.95)",
    gradient: "linear-gradient(135deg,#94a3b8 0%,#475569 100%)",
    glow: "rgba(71,85,105,.18)",
  },
  pro: {
    c: "#2563eb",
    soft: "rgba(37,99,235,.12)",
    tint: "rgba(219,234,254,.75)",
    gradient: "linear-gradient(135deg,#60a5fa 0%,#2563eb 55%,#1d4ed8 100%)",
    glow: "rgba(37,99,235,.28)",
  },
  premium: {
    c: "#7c3aed",
    soft: "rgba(124,58,237,.12)",
    tint: "rgba(237,233,254,.8)",
    gradient: "linear-gradient(135deg,#a78bfa 0%,#7c3aed 55%,#6d28d9 100%)",
    glow: "rgba(124,58,237,.28)",
  },
};
