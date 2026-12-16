import { Box } from "@mui/material";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import { AI_GRADIENT } from "./aiUtils";
import { noMotion, spin, twinkle } from "./aiMotion";

/** Career-OS AI avatar: sparkles inside a turning color halo. `thinking` speeds it up. */
const AiOrb = ({
  size = 32,
  thinking = false,
}: {
  size?: number;
  thinking?: boolean;
}) => (
  <Box
    aria-hidden
    sx={{ position: "relative", width: size, height: size, flexShrink: 0 }}
  >
    <Box
      sx={{
        position: "absolute",
        inset: -3,
        borderRadius: "50%",
        background:
          "conic-gradient(#4f46e5,#d946ef,#06b6d4,transparent,#4f46e5)",
        filter: "blur(3px)",
        opacity: thinking ? 1 : 0.55,
        animation: `${spin} ${thinking ? "1.1s" : "6s"} linear infinite`,
        ...noMotion,
      }}
    />
    <Box
      sx={{
        position: "relative",
        width: "100%",
        height: "100%",
        borderRadius: "50%",
        display: "grid",
        placeItems: "center",
        color: "#fff",
        background: AI_GRADIENT,
      }}
    >
      <AutoAwesomeRoundedIcon
        sx={{
          fontSize: size * 0.55,
          animation: `${twinkle} ${thinking ? "0.9s" : "3.5s"} ease-in-out infinite`,
          ...noMotion,
        }}
      />
    </Box>
  </Box>
);

export default AiOrb;
