import { getPlan } from "../../../types/plans";
import type { AiGate } from "../../../types/aiBuilder";

export const AI_GRADIENT = "linear-gradient(135deg,#6366f1 0%,#2563eb 55%,#06b6d4 100%)";
export const AI_GLOW = "rgba(79,70,229,.35)";

export interface ApiErr { status?: number | string; message: string; code?: string; requiredPlan?: string }

export const apiErr = (e: unknown): ApiErr => {
  const x = e as {
    status?: number | string;
    data?: { message?: string; errors?: { code?: string; requiredPlan?: string }[] };
  };
  const first = x?.data?.errors?.[0];
  return {
    status: x?.status,
    message: x?.data?.message ?? "Something went wrong. Please try again.",
    code: first?.code,
    requiredPlan: first?.requiredPlan,
  };
};

export const gateReason = (g: AiGate): string => {
  switch (g.code) {
    case "PROFILE_EMPTY":
      return "Add your basic details first";
    case "PROFILE_INCOMPLETE":
      return "Complete the missing sections first";
    case "PLAN_REQUIRED":
      return g.requiredPlan ? `Needs the ${getPlan(g.requiredPlan).name} plan` : "Needs a higher plan";
    default:
      return "";
  }
};

export const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30);

export const SLUG_RE = /^[a-z0-9-]{3,30}$/;
