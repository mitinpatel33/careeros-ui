import { Box, Button, Stack, Typography } from "@mui/material";
import { motion } from "framer-motion";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import QuizRoundedIcon from "@mui/icons-material/QuizRounded";
import FactCheckRoundedIcon from "@mui/icons-material/FactCheckRounded";
import RocketLaunchRoundedIcon from "@mui/icons-material/RocketLaunchRounded";
import { glass } from "../../payment/glass";
import { AI_GRADIENT } from "./aiUtils";
import type { AiTurn } from "../../../types/aiBuilder";

const FEATURES = [
  { icon: <QuizRoundedIcon />, title: "Smart questions", text: "Tailored to your profession and job title." },
  { icon: <FactCheckRoundedIcon />, title: "Instant checks", text: "Catches blank or invalid answers and helps you fix them." },
  { icon: <RocketLaunchRoundedIcon />, title: "Publish & download", text: "Pick a template, go live, export PDF or Word." },
];

interface Props { turn: AiTurn; busy: boolean; onStart: (mode: "fresh" | "continue") => void }

const WelcomeHero = ({ turn, busy, onStart }: Props) => (
  <Box sx={{ textAlign: "center", py: { xs: 2, md: 4 }, px: { xs: 0.5, sm: 2 } }}>
    <motion.div
      animate={{ scale: [1, 1.06, 1] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      style={{ display: "inline-block" }}
    >
      <Box
        sx={{
          width: 84,
          height: 84,
          borderRadius: "50%",
          display: "grid",
          placeItems: "center",
          color: "#fff",
          background: AI_GRADIENT,
          boxShadow: "0 0 0 12px rgba(99,102,241,.12), 0 20px 40px -10px rgba(79,70,229,.55)",
        }}
      >
        <AutoAwesomeRoundedIcon sx={{ fontSize: 44 }} />
      </Box>
    </motion.div>

    <Typography
      component="h1"
      sx={{
        mt: 2.5,
        fontWeight: 800,
        fontFamily: glass.fontFamily,
        fontSize: { xs: 26, md: 34 },
        letterSpacing: "-0.02em",
        background: "linear-gradient(135deg,#1e3a8a 0%,#4f46e5 60%,#06b6d4 100%)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
      }}
    >
      {turn.user?.firstName ? `Hi ${turn.user.firstName}, ` : "Hi, "}I&apos;m Career-OS AI
    </Typography>

    <Stack spacing={1} sx={{ mt: 1.25, maxWidth: 560, mx: "auto" }}>
      {turn.messages.slice(1).map((m) => (
        <Typography key={m.text} sx={{ color: glass.inkSoft, fontSize: { xs: 14, md: 15 }, lineHeight: 1.6, fontFamily: glass.fontFamily }}>
          {m.text}
        </Typography>
      ))}
    </Stack>

    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 3, justifyContent: "center", alignItems: "stretch" }}>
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
            ...(i === 0 ? { background: AI_GRADIENT, boxShadow: "0 14px 28px -10px rgba(79,70,229,.6)" } : {}),
          }}
        >
          {c.label}
        </Button>
      ))}
    </Stack>

    <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} sx={{ mt: 4, textAlign: "left" }}>
      {FEATURES.map((f) => (
        <Stack
          key={f.title}
          direction="row"
          spacing={1.5}
          sx={{ flex: 1, p: 1.75, borderRadius: "18px", bgcolor: "rgba(255,255,255,.75)", border: glass.border, alignItems: "flex-start" }}
        >
          <Box sx={{ width: 38, height: 38, borderRadius: "12px", display: "grid", placeItems: "center", color: "#4f46e5", bgcolor: "rgba(238,242,255,.95)", flexShrink: 0 }}>
            {f.icon}
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: 14, color: "#0f172a" }}>{f.title}</Typography>
            <Typography sx={{ fontSize: 13, color: glass.inkMuted, lineHeight: 1.45 }}>{f.text}</Typography>
          </Box>
        </Stack>
      ))}
    </Stack>
  </Box>
);

export default WelcomeHero;
