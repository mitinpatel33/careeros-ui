import type { ReactNode } from "react";
import { Box, Dialog, IconButton, Stack, Typography, useMediaQuery, useTheme } from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { glass } from "../../payment/glass";
import { AI_GRADIENT } from "./aiUtils";

interface Props {
  open: boolean;
  title: string;
  subtitle?: string;
  maxWidth?: "xs" | "sm" | "md" | "lg";
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

const DialogShell = ({ open, title, subtitle, maxWidth = "sm", onClose, children, footer }: Props) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={fullScreen}
      fullWidth
      maxWidth={maxWidth}
      slotProps={{ paper: { sx: { borderRadius: fullScreen ? 0 : "26px", overflow: "hidden", bgcolor: "rgba(255,255,255,.97)" } } }}
    >
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", p: 2, pl: 2.5, background: AI_GRADIENT, color: "#fff" }}>
        <Box>
          <Typography component="h2" sx={{ fontWeight: 800, fontSize: 18, fontFamily: glass.fontFamily }}>{title}</Typography>
          {subtitle && <Typography sx={{ fontSize: 12.5, opacity: 0.9 }}>{subtitle}</Typography>}
        </Box>
        <IconButton onClick={onClose} aria-label="Close" sx={{ color: "#fff", bgcolor: "rgba(255,255,255,.16)", "&:hover": { bgcolor: "rgba(255,255,255,.28)" } }}>
          <CloseRoundedIcon />
        </IconButton>
      </Stack>
      <Box sx={{ p: { xs: 2, sm: 2.5 }, flex: 1, overflowY: "auto" }}>{children}</Box>
      {footer && <Box sx={{ p: 2, borderTop: "1px solid rgba(226,232,240,.9)" }}>{footer}</Box>}
    </Dialog>
  );
};

export default DialogShell;
