import { keyframes } from "@mui/material/styles";

/** Shared colors and animations for AI mode. */
export const AI_FLOW =
  "linear-gradient(90deg,#4f46e5,#8b5cf6,#d946ef,#06b6d4,#4f46e5)";

export const flow = keyframes`
  from { background-position: 0% 50%; }
  to { background-position: 300% 50%; }
`;
export const spin = keyframes`to { transform: rotate(360deg); }`;
export const twinkle = keyframes`
  0%, 100% { transform: scale(1) rotate(0deg); }
  50% { transform: scale(1.18) rotate(14deg); }
`;
export const wordIn = keyframes`
  from { opacity: 0; filter: blur(4px); }
  to { opacity: 1; filter: blur(0); }
`;
export const drift = keyframes`
  0%, 100% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(40px, 30px) scale(1.15); }
`;

/** Spread into any animated `sx` block. */
export const noMotion = {
  "@media (prefers-reduced-motion: reduce)": { animation: "none" },
} as const;

/** Text filled with the moving gradient. */
export const flowText = {
  background: AI_FLOW,
  backgroundSize: "300% 100%",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  WebkitTextFillColor: "transparent",
  animation: `${flow} 7s linear infinite`,
  ...noMotion,
} as const;
