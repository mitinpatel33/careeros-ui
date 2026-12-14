import { Box, Button, Chip, Stack, Tooltip, Typography } from "@mui/material";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import PaletteRoundedIcon from "@mui/icons-material/PaletteRounded";
import RocketLaunchRoundedIcon from "@mui/icons-material/RocketLaunchRounded";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import EditNoteRoundedIcon from "@mui/icons-material/EditNoteRounded";
import { glass } from "../../payment/glass";
import { AI_GRADIENT, gateReason } from "./aiUtils";
import type { AiAction, AiGate, AiReview } from "../../../types/aiBuilder";

export type FinishDialog = "template" | "publish" | "download";

export const ScoreRing = ({ score, size = 92 }: { score: number; size?: number }) => {
  const r = (size - 12) / 2;
  const c = 2 * Math.PI * r;
  const color = score >= 70 ? "#16a34a" : score >= 30 ? "#f59e0b" : "#ef4444";
  return (
    <Box sx={{ position: "relative", width: size, height: size, flexShrink: 0 }} role="img" aria-label={`Resume score ${score} percent`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={9} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={9}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - score / 100)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset .8s ease" }}
        />
      </svg>
      <Typography sx={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontWeight: 800, fontSize: size * 0.27, color: "#0f172a", fontFamily: glass.fontFamily }}>
        {score}%
      </Typography>
    </Box>
  );
};

const LEVEL = {
  blocked: { label: "Needs basics", bg: "#fef2f2", color: "#b91c1c" },
  partial: { label: "Almost there", bg: "#fffbeb", color: "#92400e" },
  ready: { label: "Ready to publish", bg: "#f0fdf4", color: "#166534" },
} as const;

interface BtnProps {
  label: string;
  icon: React.ReactNode;
  gate: AiGate;
  onClick: () => void;
  primary?: boolean;
}

const GateButton = ({ label, icon, gate, onClick, primary }: BtnProps) => {
  const blocked = gate.code === "PROFILE_EMPTY" || gate.code === "PROFILE_INCOMPLETE";
  const planLocked = gate.code === "PLAN_REQUIRED";
  return (
    <Tooltip title={gate.allowed ? "" : gateReason(gate)} arrow>
      {/* span keeps the tooltip working on disabled buttons */}
      <span style={{ flex: 1, minWidth: 150 }}>
        <Button
          fullWidth
          disabled={blocked}
          onClick={onClick}
          variant={primary && gate.allowed ? "contained" : "outlined"}
          startIcon={planLocked || blocked ? <LockRoundedIcon /> : icon}
          sx={{
            height: 46,
            borderRadius: "14px",
            textTransform: "none",
            fontWeight: 800,
            fontFamily: glass.fontFamily,
            ...(primary && gate.allowed ? { background: AI_GRADIENT, boxShadow: "0 10px 20px -8px rgba(79,70,229,.5)" } : {}),
          }}
        >
          {planLocked && gate.requiredPlan ? `${label} (upgrade)` : label}
        </Button>
      </span>
    </Tooltip>
  );
};

interface Props {
  review: AiReview;
  disabled: boolean;
  onOpen: (d: FinishDialog) => void;
  onAction: (a: AiAction) => void;
}

/** Closing card: score, what's missing, smart suggestions and the gated next steps. */
const ReviewCard = ({ review, disabled, onOpen, onAction }: Props) => {
  const { analysis, permissions } = review;
  const lvl = LEVEL[analysis.level];
  const fixes = review.actions.filter((a) => a.id === "jump" || a.id === "reset");

  return (
    <Box
      sx={{
        p: { xs: 1.75, sm: 2.25 },
        borderRadius: "20px",
        bgcolor: "rgba(255,255,255,.95)",
        border: "1px solid rgba(199,210,254,.8)",
        boxShadow: "0 16px 36px -18px rgba(79,70,229,.35)",
      }}
    >
      <Stack direction="row" spacing={2} sx={{ alignItems: "center", mb: 1.5 }}>
        <ScoreRing score={analysis.score} />
        <Box sx={{ minWidth: 0 }}>
          <Chip size="small" label={lvl.label} sx={{ bgcolor: lvl.bg, color: lvl.color, fontWeight: 800, mb: 0.5 }} />
          <Typography sx={{ fontWeight: 800, fontSize: 18, color: "#0f172a", fontFamily: glass.fontFamily }}>
            {analysis.label}
          </Typography>
          <Typography sx={{ fontSize: 13, color: glass.inkMuted }}>
            {analysis.level === "ready" ? "Pick a template, then publish or download." : "Finish the items below to unlock publishing."}
          </Typography>
        </Box>
      </Stack>

      {analysis.blockers.length > 0 && (
        <Stack spacing={0.5} sx={{ mb: 1.25 }}>
          {analysis.blockers.map((b) => (
            <Typography key={b.message} sx={{ fontSize: 13, color: "#92400e", bgcolor: "#fffbeb", border: "1px solid #fde68a", borderRadius: "10px", px: 1.25, py: 0.6 }}>
              {b.message}
            </Typography>
          ))}
        </Stack>
      )}

      {fixes.length > 0 && (
        <Stack direction="row" sx={{ flexWrap: "wrap", gap: 0.75, mb: 1.5 }}>
          {fixes.map((a) => (
            <Chip
              key={`${a.id}-${a.target ?? ""}`}
              icon={<EditNoteRoundedIcon />}
              label={a.label}
              disabled={disabled}
              onClick={() => onAction(a)}
              sx={{ fontWeight: 700, bgcolor: "rgba(238,242,255,.95)", color: "#3730a3", border: "1px solid rgba(165,180,252,.8)" }}
            />
          ))}
        </Stack>
      )}

      {analysis.tips.length > 0 && (
        <Box sx={{ mb: 1.75 }}>
          <Typography sx={{ fontSize: 11.5, fontWeight: 800, letterSpacing: 1, textTransform: "uppercase", color: "#6366f1", mb: 0.5 }}>
            Make it stronger
          </Typography>
          {analysis.tips.slice(0, 4).map((t) => (
            <Stack key={t.id} direction="row" sx={{ alignItems: "center", justifyContent: "space-between", gap: 1, py: 0.5, borderTop: "1px dashed rgba(148,163,184,.4)" }}>
              <Typography sx={{ fontSize: 13.5, color: "#334155" }}>{t.message}</Typography>
              <Button size="small" disabled={disabled} onClick={() => onAction({ id: "jump", target: t.step, label: "Improve" })} sx={{ textTransform: "none", fontWeight: 800, flexShrink: 0 }}>
                Improve
              </Button>
            </Stack>
          ))}
        </Box>
      )}

      <Stack direction="row" sx={{ gap: 1, flexWrap: "wrap" }}>
        <GateButton label="Choose template" icon={<PaletteRoundedIcon />} gate={permissions.templates} onClick={() => onOpen("template")} primary />
        <GateButton label="Publish" icon={<RocketLaunchRoundedIcon />} gate={permissions.publish} onClick={() => onOpen("publish")} />
        <GateButton
          label="Download"
          icon={<DownloadRoundedIcon />}
          gate={permissions.download.pdf.allowed || permissions.download.pdf.code === "PLAN_REQUIRED" ? permissions.download.pdf : permissions.download.docx}
          onClick={() => onOpen("download")}
        />
      </Stack>
    </Box>
  );
};

export default ReviewCard;
