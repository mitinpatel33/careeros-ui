import { memo, type ReactNode } from "react";
import { Box, Stack, Typography } from "@mui/material";
import { motion } from "framer-motion";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import LightbulbOutlinedIcon from "@mui/icons-material/LightbulbOutlined";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import { glass } from "../../payment/glass";
import { AI_GRADIENT } from "./aiUtils";
import AiOrb from "./AiOrb";
import { AI_FLOW, flow, noMotion, wordIn } from "./aiMotion";
import type { ChatItem } from "./useAiBuilder";

export { AiOrb };

interface Tone {
  bg: string;
  border: string;
  color: string;
  icon?: ReactNode;
  label?: string;
}

const TONES: Record<string, Tone> = {
  text: {
    bg: "rgba(255,255,255,.92)",
    border: "rgba(226,232,240,.9)",
    color: "#0f172a",
  },
  intro: {
    bg: "rgba(255,255,255,.92)",
    border: "rgba(226,232,240,.9)",
    color: "#0f172a",
  },
  hint: {
    bg: "rgba(255,255,255,.7)",
    border: "rgba(226,232,240,.9)",
    color: "#475569",
  },
  info: {
    bg: "rgba(238,242,255,.9)",
    border: "rgba(199,210,254,.9)",
    color: "#3730a3",
  },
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
  confirm: {
    bg: "rgba(255,251,235,.98)",
    border: "rgba(253,230,138,.95)",
    color: "#92400e",
  },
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

interface Props {
  item: ChatItem;
  showAvatar: boolean;
}

/** Reply text that fades in word by word. */
const Words = ({ text }: { text: string }) => {
  const parts = text.split(/(\s+)/);
  const step = Math.min(45, 900 / parts.length); // long replies still finish quickly
  return (
    <>
      {parts.map((p, i) => (
        <Box
          component="span"
          key={i}
          sx={{
            animation: `${wordIn} .4s ease both`,
            animationDelay: `${i * step}ms`,
            ...noMotion,
          }}
        >
          {p}
        </Box>
      ))}
    </>
  );
};

const ChatMessage = memo(({ item, showAvatar }: Props) => {
  const isUser = item.role === "user";
  const tone = TONES[item.type] ?? TONES.text;
  // plain replies sit straight on the page; tips, warnings etc. keep a card
  const plain = !isUser && (item.type === "text" || item.type === "intro");

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
      } as any}
    >
      <Stack
        direction="row"
        spacing={1}
        sx={{
          maxWidth: { xs: "96%", sm: "85%" },
          minWidth: 0,
          alignItems: "flex-start",
        }}
      >
        {!isUser &&
          (showAvatar ? <AiOrb /> : <Box sx={{ width: 32, flexShrink: 0 }} />)}
        <Box
          sx={{
            minWidth: 0,
            px: plain ? 0.25 : 1.75,
            py: plain ? 0.6 : 1.15,
            borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
            fontFamily: glass.fontFamily,
            fontSize: 14.5,
            lineHeight: 1.55,
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            ...(isUser
              ? {
                  color: "#fff",
                  background: AI_GRADIENT,
                  boxShadow: "0 8px 18px -8px rgba(37,99,235,.55)",
                }
              : plain
                ? { color: tone.color }
                : {
                    color: tone.color,
                    background: tone.bg,
                    border: `1px solid ${tone.border}`,
                    backdropFilter: "blur(10px)",
                    boxShadow: "0 2px 10px rgba(15,23,42,.04)",
                    ...(item.type === "info" || item.type === "hint"
                      ? { fontSize: 13.5 }
                      : {}),
                  }),
          }}
        >
          {!isUser && tone.label && (
            <Stack
              direction="row"
              spacing={0.5}
              sx={{
                alignItems: "center",
                mb: 0.4,
                fontWeight: 800,
                fontSize: 11.5,
                letterSpacing: 0.6,
                textTransform: "uppercase",
              }}
            >
              {tone.icon}
              <span>{tone.label}</span>
            </Stack>
          )}
          {!isUser && !tone.label && tone.icon && (
            <Box
              sx={{
                display: "inline-flex",
                verticalAlign: "text-bottom",
                mr: 0.6,
              }}
            >
              {tone.icon}
            </Box>
          )}
          <Typography
            component="span"
            sx={{ font: "inherit", color: "inherit" }}
          >
            {item.animate && !isUser ? <Words text={item.text} /> : item.text}
          </Typography>
        </Box>
      </Stack>
    </motion.div>
  );
});
ChatMessage.displayName = "ChatMessage";

export default ChatMessage;

/** "Thinking" state: spinning orb and three shimmering lines. */
export const TypingDots = () => (
  <Stack
    direction="row"
    spacing={1.25}
    sx={{ alignItems: "flex-start", flexShrink: 0, py: 0.5 }}
    aria-label="Career-OS AI is thinking"
    role="status"
  >
    <AiOrb thinking />
    <Stack spacing={0.9} sx={{ flex: 1, maxWidth: 420, pt: 0.5 }}>
      {["100%", "82%", "55%"].map((width, i) => (
        <Box
          key={width}
          sx={{
            width,
            height: 11,
            borderRadius: 6,
            background: AI_FLOW,
            backgroundSize: "300% 100%",
            opacity: 0.35,
            animation: `${flow} 1.8s linear infinite`,
            animationDelay: `${i * -0.3}s`,
            ...noMotion,
          }}
        />
      ))}
    </Stack>
  </Stack>
);
