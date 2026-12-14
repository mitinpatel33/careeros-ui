import type { PlanId } from "./plans";

export type AiStage = "welcome" | "profession" | "jobTitle" | "ask" | "review";
export type AiMsgType =
  | "intro" | "text" | "info" | "tip" | "warning" | "hint" | "draft" | "confirm" | "success";

export interface AiChip { value: string; label: string }
export interface AiMessage { role: "ai" | "user"; type?: AiMsgType; text: string }
export interface AiAction { id: string; label: string; target?: string }

export interface AiInput {
  kind: "choice" | "text" | "textarea" | "multi" | "none";
  inputType?: string;
  field?: string;
  chips?: AiChip[];
  placeholder?: string;
  example?: string | null;
  required?: boolean;
  allowSkip?: boolean;
  allowBack?: boolean;
  allowText?: boolean;
  maxLength?: number;
  draft?: string;
}

export interface AiProgress { percent: number; step: string | null; label: string; index: number; total: number }
export interface AiWarning { code: string; level: "warn" | "high"; message: string; strikes?: number; actions: AiAction[] }
export interface AiConfirm { id: string; actions: AiAction[] }

export type AiLevel = "blocked" | "partial" | "ready";
export interface AiGate { allowed: boolean; code?: "PROFILE_EMPTY" | "PROFILE_INCOMPLETE" | "PLAN_REQUIRED"; requiredPlan?: PlanId }
export interface AiPermissions {
  level: AiLevel;
  plan: PlanId;
  templates: AiGate;
  publish: AiGate;
  download: { pdf: AiGate; docx: AiGate };
}
export interface AiAnalysis {
  score: number;
  label: string;
  level: AiLevel;
  sections: { key: string; label: string; weight: number; fraction: number }[];
  blockers: { step: string | null; message: string }[];
  tips: { id: string; severity: "high" | "medium" | "low"; step: string; message: string }[];
}
export interface AiReview {
  analysis: AiAnalysis;
  permissions: AiPermissions;
  upgrade: { requiredPlan: PlanId; name: string } | null;
  template: {
    current: string | null;
    effective: string;
    recommended: string;
    recommendedLocked: { id: string; requiredPlan: PlanId } | null;
  };
  actions: AiAction[];
  messages: AiMessage[];
}

export interface AiTurn {
  exists?: boolean;
  stage: AiStage;
  progress: AiProgress;
  messages: AiMessage[];
  input: AiInput;
  menu: AiAction[];
  warning: AiWarning | null;
  confirm: AiConfirm | null;
  review: AiReview | null;
  rev?: number;
  transcript?: AiMessage[];
  user?: { firstName: string; lastName: string; email: string };
}

export interface SendPayload { text?: string; action?: string; target?: string }
export interface PublishResult { url: string; data: { publishedUrl: string; profileSlug: string } }
