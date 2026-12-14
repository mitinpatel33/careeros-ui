import { memo, type ReactNode } from "react";
import { Box, Stack, Typography } from "@mui/material";
import { motion } from "framer-motion";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import LightbulbOutlinedIcon from "@mui/icons-material/LightbulbOutlined";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import { glass } from "../../payment/glass";
import { AI_GRADIENT } from "./aiUtils";
import type { ChatItem } from "./useAiBuilder";

export const AiOrb = ({ size = 32 }: { size?: number }) => (
  <Box
    aria-hidden
    sx={{
      width: size,
      height: size,
      flexShrink: 0,
      borderRadius: "50%",
      display: "grid",
      placeItems: "center",
      color: "#fff",
      background: AI_GRADIENT,
      boxShadow: "0 6px 14px -4px rgba(79,70,229,.5)",
    }}
  >
    <AutoAwesomeRoundedIcon sx={{ fontSize: size * 0.55 }} />
  </Box>
);

interface Tone { bg: string; border: string; color: string; icon?: ReactNode; label?: string }

const TONES: Record<string, Tone> = {
  text: { bg: "rgba(255,255,255,.92)", border: "rgba(226,232,240,.9)", color: "#0f172a" },
  intro: { bg: "rgba(255,255,255,.92)", border: "rgba(226,232,240,.9)", color: "#0f172a" },
  hint: { bg: "rgba(255,255,255,.7)", border: "rgba(226,232,240,.9)", color: "#475569" },
  info: { bg: "rgba(238,242,255,.9)", border: "rgba(199,210,254,.9)", color: "#3730a3" },
  tip: {
    bg: "rgba(245,243,255,.95)",
    border: "rgba(221,214,254,.95)",
    color: "#5b21b6",
    icon: <LightbulbOutlinedIcon sx={{ fontSize: 16 }} />,
    label: "Tip",
  },
  warning: {
    bg: "rgba(255,251,235,.98)",
    border: "rgba(253,230,138,.95)",
    color: "#92400e",
    icon: <WarningAmberRoundedIcon sx={{ fontSize: 16 }} />,
    label: "Heads up",
  },
  confirm: { bg: "rgba(255,251,235,.98)", border: "rgba(253,230,138,.95)", color: "#92400e" },
  success: {
    bg: "rgba(240,253,244,.98)",
    border: "rgba(187,247,208,.95)",
    color: "#166534",
    icon: <CheckCircleRoundedIcon sx={{ fontSize: 16 }} />,
  },
  draft: {
    bg: "linear-gradient(135deg,rgba(238,242,255,.95),rgba(236,254,255,.95))",
    border: "rgba(165,180,252,.9)",
    color: "#1e1b4b",
    icon: <AutoAwesomeRoundedIcon sx={{ fontSize: 16 }} />,
    label: "AI draft",
  },
};

interface Props { item: ChatItem; showAvatar: boolean }

const ChatMessage = memo(({ item, showAvatar }: Props) => {
  const isUser = item.role === "user";
  const tone = TONES[item.type] ?? TONES.text;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      style={{ display: "flex", justifyContent: isUser ? "flex-end" : "flex-start" }}
    >
      <Stack direction="row" spacing={1} sx={{ maxWidth: { xs: "92%", sm: "82%" }, alignItems: "flex-end" }}>
        {!isUser && (showAvatar ? <AiOrb /> : <Box sx={{ width: 32, flexShrink: 0 }} />)}
        <Box
          sx={{
            px: 1.75,
            py: 1.15,
            borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
            fontFamily: glass.fontFamily,
            fontSize: 14.5,
            lineHeight: 1.55,
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            ...(isUser
              ? { color: "#fff", background: AI_GRADIENT, boxShadow: "0 8px 18px -8px rgba(37,99,235,.55)" }
              : {
                  color: tone.color,
                  background: tone.bg,
                  border: `1px solid ${tone.border}`,
                  backdropFilter: "blur(10px)",
                  boxShadow: "0 2px 10px rgba(15,23,42,.04)",
                  ...(item.type === "info" || item.type === "hint" ? { fontSize: 13.5 } : {}),
                }),
          }}
        >
          {!isUser && tone.label && (
            <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", mb: 0.4, fontWeight: 800, fontSize: 11.5, letterSpacing: 0.6, textTransform: "uppercase" }}>
              {tone.icon}
              <span>{tone.label}</span>
            </Stack>
          )}
          {!isUser && !tone.label && tone.icon && (
            <Box sx={{ display: "inline-flex", verticalAlign: "text-bottom", mr: 0.6 }}>{tone.icon}</Box>
          )}
          <Typography component="span" sx={{ font: "inherit", color: "inherit" }}>
            {item.text}
          </Typography>
        </Box>
      </Stack>
    </motion.div>
  );
});
ChatMessage.displayName = "ChatMessage";

export default ChatMessage;

export const TypingDots = () => (
  <Stack direction="row" spacing={1} sx={{ alignItems: "flex-end" }} aria-label="Career-OS AI is typing" role="status">
    <AiOrb />
    <Stack
      direction="row"
      spacing={0.6}
      sx={{ px: 1.75, py: 1.6, borderRadius: "18px 18px 18px 4px", bgcolor: "rgba(255,255,255,.92)", border: "1px solid rgba(226,232,240,.9)" }}
    >
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          style={{ width: 7, height: 7, borderRadius: "50%", background: "#6366f1", display: "block" }}
          animate={{ opacity: [0.25, 1, 0.25], y: [0, -3, 0] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </Stack>
  </Stack>
);
