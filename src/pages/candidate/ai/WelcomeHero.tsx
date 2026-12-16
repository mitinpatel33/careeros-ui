import { Box, Button, Stack, Typography } from "@mui/material";
import { motion } from "framer-motion";
import QuizRoundedIcon from "@mui/icons-material/QuizRounded";
import FactCheckRoundedIcon from "@mui/icons-material/FactCheckRounded";
import RocketLaunchRoundedIcon from "@mui/icons-material/RocketLaunchRounded";
import { glass } from "../../payment/glass";
import { AI_GRADIENT } from "./aiUtils";
import AiOrb from "./AiOrb";
import { flowText } from "./aiMotion";
import type { AiTurn } from "../../../types/aiBuilder";

const FEATURES = [
  {
    icon: <QuizRoundedIcon />,
    title: "Smart questions",
    text: "Tailored to your profession and job title.",
  },
  {
    icon: <FactCheckRoundedIcon />,
    title: "Instant checks",
    text: "Catches blank or invalid answers and helps you fix them.",
  },
  {
    icon: <RocketLaunchRoundedIcon />,
    title: "Publish & download",
    text: "Pick a template, go live, export PDF or Word.",
  },
];

interface Props {
  turn: AiTurn;
  busy: boolean;
  onStart: (mode: "fresh" | "continue") => void;
}

const WelcomeHero = ({ turn, busy, onStart }: Props) => (
  <Box
    sx={{
      position: "relative",
      my: "auto",
      textAlign: "center",
      py: { xs: 3, md: 4 },
      px: { xs: 1.5, sm: 3 },
    }}
  >
    <Box sx={{ display: "inline-block" }}>
      <motion.div
        initial={{ scale: 0.4, opacity: 0, rotate: -90 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 120, damping: 12 }}
      >
        <AiOrb size={76} />
      </motion.div>
    </Box>

    <Typography
      component="h1"
      sx={{
        mt: 2.5,
        fontWeight: 800,
        fontFamily: glass.fontFamily,
        fontSize: { xs: 26, md: 34 },
        letterSpacing: "-0.02em",
        ...flowText,
      }}
    >
      {turn.user?.firstName ? `Hi ${turn.user.firstName}, ` : "Hi, "}I&apos;m
      Career-OS AI
    </Typography>

    <Stack spacing={1} sx={{ mt: 1.25, maxWidth: 560, mx: "auto" }}>
      {turn.messages.slice(1).map((m) => (
        <Typography
          key={m.text}
          sx={{
            color: glass.inkSoft,
            fontSize: { xs: 14, md: 15 },
            lineHeight: 1.6,
            fontFamily: glass.fontFamily,
          }}
        >
          {m.text}
        </Typography>
      ))}
    </Stack>

    <Stack
      direction={{ xs: "column", sm: "row" }}
      spacing={1.5}
      sx={{ mt: 3, justifyContent: "center", alignItems: "stretch" }}
    >
      {turn.input.chips?.map((c, i) => (
        <Button
          key={c.value}
          disabled={busy}
          onClick={() => onStart(c.value === "continue" ? "continue" : "fresh")}
          variant={i === 0 ? "contained" : "outlined"}
          size="large"
          sx={{
            borderRadius: "16px",
            textTransform: "none",
            fontWeight: 800,
            px: 4,
            py: 1.3,
            ...(i === 0
              ? {
                  background: AI_GRADIENT,
                  boxShadow: "0 14px 28px -10px rgba(79,70,229,.6)",
                }
              : {}),
          }}
        >
          {c.label}
        </Button>
      ))}
    </Stack>

    <Stack
      direction={{ xs: "column", md: "row" }}
      spacing={1.5}
      sx={{ mt: 4, textAlign: "left" }}
    >
      {FEATURES.map((f, i) => (
        <Box key={f.title} sx={{ flex: 1, display: "flex" }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 + i * 0.12 }}
            whileHover={{ y: -4 }}
          >
            <Stack
              direction="row"
              spacing={1.5}
              sx={{
                flex: 1,
                p: 1.75,
                borderRadius: "18px",
                bgcolor: "rgba(255,255,255,.75)",
                border: glass.border,
                alignItems: "flex-start",
              }}
            >
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: "12px",
                  display: "grid",
                  placeItems: "center",
                  color: "#4f46e5",
                  bgcolor: "rgba(238,242,255,.95)",
                  flexShrink: 0,
                }}
              >
                {f.icon}
              </Box>
              <Box>
                <Typography
                  sx={{ fontWeight: 800, fontSize: 14, color: "#0f172a" }}
                >
                  {f.title}
                </Typography>
                <Typography
                  sx={{ fontSize: 13, color: glass.inkMuted, lineHeight: 1.45 }}
                >
                  {f.text}
                </Typography>
              </Box>
            </Stack>
          </motion.div>
        </Box>
      ))}
    </Stack>
  </Box>
);

export default WelcomeHero;
