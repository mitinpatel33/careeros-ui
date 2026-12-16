import { useEffect, useState } from "react";
import { Box, Button, Fab, IconButton, Stack, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import EditNoteRoundedIcon from "@mui/icons-material/EditNoteRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { useLocation, useNavigate } from "react-router-dom";
import { useGetAiSessionQuery } from "../../../services/aiBuilderApi";
import { glass } from "../../payment/glass";
import { AI_GRADIENT } from "./aiUtils";
import AiOrb from "./AiOrb";
import { AI_FLOW, flow, noMotion, twinkle } from "./aiMotion";

export const AI_PATH = "/candidate/ai";
export const MANUAL_PATH = "/candidate/profile";

/** 1) Primary entry: segmented "Manual | AI" switch. Drop it in the profile header. */
export const AiModeSwitch = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const mode = pathname.startsWith(AI_PATH) ? "ai" : "manual";
  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      value={mode}
      aria-label="Resume builder mode"
      onChange={(_, v: "ai" | "manual" | null) => v && navigate(v === "ai" ? AI_PATH : MANUAL_PATH)}
      sx={{ bgcolor: "rgba(255,255,255,.85)", borderRadius: "999px", p: 0.4, boxShadow: "inset 0 0 0 1px rgba(148,163,184,.3)" }}
    >
      <ToggleButton value="manual" sx={{ border: 0, borderRadius: "999px !important", textTransform: "none", fontWeight: 700, px: 1.75, gap: 0.75, "&.Mui-selected": { bgcolor: "#e0e7ff", color: "#3730a3" } }}>
        <EditNoteRoundedIcon fontSize="small" /> Manual
      </ToggleButton>
      <ToggleButton
        value="ai"
        sx={{
          border: 0,
          borderRadius: "999px !important",
          textTransform: "none",
          fontWeight: 800,
          px: 1.75,
          gap: 0.75,
          "&.Mui-selected, &.Mui-selected:hover": { color: "#fff", background: AI_GRADIENT },
        }}
      >
        <AutoAwesomeRoundedIcon fontSize="small" sx={{ animation: `${twinkle} 2.8s ease-in-out infinite`, ...noMotion }} /> AI
      </ToggleButton>
    </ToggleButtonGroup>
  );
};

/** 2) Floating launcher + keyboard shortcut (Ctrl/Cmd + Shift + A). Mount once in MainLayout (candidate portal). */
export const AiLauncher = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "a") {
        e.preventDefault();
        navigate(AI_PATH);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate]);

  if (pathname.startsWith(AI_PATH) || pathname.startsWith("/candidate/profession")) return null;
  return (
    <Fab
      variant="extended"
      onClick={() => navigate(AI_PATH)}
      aria-label="Build my resume with Career-OS AI"
      sx={{
        position: "fixed",
        right: { xs: 16, md: 28 },
        bottom: { xs: 16, md: 28 },
        zIndex: 1200,
        color: "#fff",
        fontWeight: 800,
        textTransform: "none",
        background: AI_FLOW,
        backgroundSize: "300% 100%",
        animation: `${flow} 7s linear infinite`,
        boxShadow: "0 16px 32px -10px rgba(79,70,229,.6)",
        "&:hover": { background: AI_FLOW, backgroundSize: "300% 100%", filter: "brightness(1.07)" },
        // phones: a round icon button, so it covers less of the page
        minWidth: { xs: 56, sm: 48 },
        height: { xs: 56, sm: 48 },
        borderRadius: "999px",
        ...noMotion,
      }}
    >
      <AutoAwesomeRoundedIcon sx={{ mr: { xs: 0, sm: 1 }, animation: `${twinkle} 2.8s ease-in-out infinite`, ...noMotion }} />
      <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>Build with AI</Box>
    </Fab>
  );
};

const DISMISS_KEY = "careeros.aiNudge.dismissed";
const readDismissed = () => {
  try {
    return sessionStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
};

/** 3) Smart nudge: shown when completion < 60% or an unfinished AI chat exists. */
export const AiNudgeBanner = ({ completion }: { completion?: number }) => {
  const navigate = useNavigate();
  const [dismissed, setDismissed] = useState(readDismissed);
  const { data } = useGetAiSessionQuery(undefined, { skip: dismissed });

  const unfinished = !!data?.exists && data.stage !== "review";
  const low = typeof completion === "number" && completion < 60;
  if (dismissed || !(unfinished || low)) return null;

  const close = () => {
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
    setDismissed(true);
  };

  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      spacing={1.5}
      sx={{
        alignItems: { sm: "center" },
        p: 1.75,
        mb: 2,
        borderRadius: "18px",
        border: "1px solid rgba(165,180,252,.7)",
        background: "linear-gradient(135deg,rgba(238,242,255,.95),rgba(236,254,255,.95))",
        fontFamily: glass.fontFamily,
      }}
    >
      <AiOrb size={40} />
      <Box sx={{ flex: 1 }}>
        <Typography sx={{ fontWeight: 800, color: "#1e1b4b" }}>
          {unfinished ? "Pick up where you left off" : "Let AI build your resume in minutes"}
        </Typography>
        <Typography sx={{ fontSize: 13, color: "#4338ca" }}>
          {unfinished ? "Your AI chat is waiting — a few more answers to go." : "Answer a few quick questions and Career-OS AI does the rest."}
        </Typography>
      </Box>
      <Button onClick={() => navigate(AI_PATH)} variant="contained" sx={{ textTransform: "none", fontWeight: 800, borderRadius: "12px", background: AI_GRADIENT }}>
        {unfinished ? "Continue" : "Try AI mode"}
      </Button>
      <IconButton aria-label="Dismiss" onClick={close} size="small" sx={{ alignSelf: { xs: "flex-end", sm: "center" } }}>
        <CloseRoundedIcon fontSize="small" />
      </IconButton>
    </Stack>
  );
};