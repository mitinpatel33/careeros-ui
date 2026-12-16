import { useRef, useState, type KeyboardEvent } from "react";
import {
  Box,
  Button,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { motion } from "framer-motion";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import MoreVertRoundedIcon from "@mui/icons-material/MoreVertRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import SkipNextRoundedIcon from "@mui/icons-material/SkipNextRounded";
import { glass } from "../../payment/glass";
import { AI_GRADIENT } from "./aiUtils";
import { AI_FLOW, flow, noMotion } from "./aiMotion";
import type { AiAction, AiTurn } from "../../../types/aiBuilder";

interface Props {
  turn: AiTurn;
  disabled: boolean;
  onSend: (text: string, label?: string) => void;
  onAction: (action: AiAction) => void;
}

const splitTokens = (v: string) =>
  v
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

/** Remount (via `key`) on every turn, so the field is always empty and focused for the next question. */
const Composer = ({ turn, disabled, onSend, onAction }: Props) => {
  const { input, warning, confirm, menu } = turn;
  const [value, setValue] = useState("");
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const fieldRef = useRef<HTMLInputElement>(null);
  // no auto-focus on phones and tablets: the keyboard would cover the question
  const touch = useMediaQuery("(pointer: coarse)", { noSsr: true });

  const isMulti = input.kind === "multi";
  const hasText =
    input.kind !== "none" && (input.kind !== "choice" || !!input.allowText);
  const multiline = input.kind === "textarea";
  const quickActions: AiAction[] = [
    ...(confirm?.actions ?? []),
    ...(warning?.actions ?? []),
  ];

  const submit = () => {
    const t = value.trim();
    if (!t || disabled) return;
    onSend(t);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  const toggleToken = (token: string) => {
    const tokens = splitTokens(value);
    const has = tokens.some((t) => t.toLowerCase() === token.toLowerCase());
    const next = has
      ? tokens.filter((t) => t.toLowerCase() !== token.toLowerCase())
      : [...tokens, token];
    setValue(next.join(", "));
    fieldRef.current?.focus();
  };

  const activeTokens = new Set(splitTokens(value).map((t) => t.toLowerCase()));

  return (
    <Box sx={{ pt: 1.25 }}>
      {/* recovery actions from warnings / confirmations */}
      {quickActions.length > 0 && (
        <Stack direction="row" sx={{ flexWrap: "wrap", gap: 0.75, mb: 1 }}>
          {quickActions.map((a) => (
            <Chip
              key={a.id}
              label={a.label}
              disabled={disabled}
              onClick={() => onAction(a)}
              sx={{
                fontWeight: 700,
                bgcolor:
                  a.id === "reset" || a.id === "confirm_reset"
                    ? "#fef2f2"
                    : "#fffbeb",
                color:
                  a.id === "reset" || a.id === "confirm_reset"
                    ? "#b91c1c"
                    : "#92400e",
                border: "1px solid",
                borderColor:
                  a.id === "reset" || a.id === "confirm_reset"
                    ? "#fecaca"
                    : "#fde68a",
              }}
            />
          ))}
        </Stack>
      )}

      {/* suggestion chips */}
      {!!input.chips?.length && (
        <Stack
          direction="row"
          sx={{
            gap: 0.75,
            mb: 1,
            flexWrap: { xs: "nowrap", sm: "wrap" },
            overflowX: { xs: "auto", sm: "visible" },
            pb: { xs: 0.5, sm: 0 },
            scrollbarWidth: "none",
            "&::-webkit-scrollbar": { display: "none" },
            "& .MuiChip-root": { flexShrink: 0 },
          }}
          role="group"
          aria-label="Suggested answers"
        >
          {input.chips.map((c, i) => {
            const active = isMulti && activeTokens.has(c.label.toLowerCase());
            const primary = input.kind === "choice" && !input.allowText;
            return (
              <Box key={c.value} sx={{ flex: "none", maxWidth: "100%" }}>
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: Math.min(i * 0.05, 0.5) }}
                >
                  <Chip
                    label={c.label}
                    disabled={disabled}
                    onClick={() =>
                      isMulti ? toggleToken(c.label) : onSend(c.value, c.label)
                    }
                    sx={{
                      fontFamily: glass.fontFamily,
                      fontWeight: 700,
                      fontSize: primary ? 14 : 13,
                      height: primary ? 40 : 32,
                      borderRadius: "20px",
                      color: active ? "#fff" : primary ? "#fff" : "#3730a3",
                      background:
                        active || primary
                          ? AI_GRADIENT
                          : "rgba(238,242,255,.9)",
                      border: "1px solid rgba(165,180,252,.8)",
                      "&:hover": {
                        filter: "brightness(1.05)",
                        background:
                          active || primary
                            ? AI_GRADIENT
                            : "rgba(224,231,255,1)",
                      },
                    }}
                  />
                </motion.div>
              </Box>
            );
          })}
        </Stack>
      )}

      {/* text field: one rounded bar with a moving gradient edge */}
      {hasText && (
        <Box
          sx={{
            p: "2px",
            borderRadius: "28px",
            background: AI_FLOW,
            backgroundSize: "300% 100%",
            animation: `${flow} ${disabled ? "1.5s" : "6s"} linear infinite`,
            boxShadow: "0 8px 24px -12px rgba(99,102,241,.6)",
            transition: "box-shadow .25s ease",
            "&:focus-within": {
              boxShadow:
                "0 0 0 4px rgba(139,92,246,.18), 0 10px 30px -10px rgba(99,102,241,.7)",
            },
            ...noMotion,
          }}
        >
          <Stack
            direction="row"
            spacing={0.75}
            sx={{
              alignItems: "flex-end",
              bgcolor: "#fff",
              borderRadius: "26px",
              p: 0.5,
              pl: 1,
            }}
          >
            <TextField
              inputRef={fieldRef}
              autoFocus={!touch}
              fullWidth
              multiline={multiline}
              minRows={1}
              maxRows={5}
              value={value}
              disabled={disabled}
              onChange={(e) =>
                setValue(e.target.value.slice(0, input.maxLength ?? 1000))
              }
              onKeyDown={onKey}
              placeholder={input.placeholder || "Type your answer…"}
              slotProps={{
                htmlInput: {
                  inputMode:
                    input.inputType === "tel"
                      ? "tel"
                      : input.inputType === "url"
                        ? "url"
                        : input.inputType === "number"
                          ? "numeric"
                          : "text",
                  "aria-label": input.placeholder || "Your answer",
                  maxLength: input.maxLength,
                },
              }}
              sx={{
                alignSelf: "center",
                // 16px stops iOS from zooming in on focus
                "& .MuiOutlinedInput-root": {
                  fontFamily: glass.fontFamily,
                  fontSize: { xs: 16, md: 15 },
                  px: 0.75,
                  py: multiline ? 1 : 0,
                },
                "& .MuiOutlinedInput-input": { py: 1.25 },
                "& .MuiInputBase-inputMultiline": { py: 0.25 },
                "& fieldset": { border: "none" },
              }}
            />
            <IconButton
              aria-label="Send"
              onClick={submit}
              disabled={disabled || !value.trim()}
              sx={{
                width: 44,
                height: 44,
                flexShrink: 0,
                color: "#fff",
                background: AI_GRADIENT,
                transition: "transform .2s ease",
                transform: value.trim()
                  ? "scale(1) rotate(-20deg)"
                  : "scale(.9)",
                "&:hover": {
                  background: AI_GRADIENT,
                  filter: "brightness(1.08)",
                },
                "&.Mui-disabled": { background: "#e2e8f0", color: "#94a3b8" },
              }}
            >
              <SendRoundedIcon fontSize="small" />
            </IconButton>
          </Stack>
        </Box>
      )}

      {/* footer: back / skip / menu */}
      {input.kind !== "none" && (
        <Stack
          direction="row"
          sx={{
            mt: 0.75,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Stack direction="row" spacing={0.5}>
            {input.allowBack && (
              <Button
                size="small"
                disabled={disabled}
                startIcon={<ArrowBackRoundedIcon />}
                onClick={() => onAction({ id: "back", label: "Back" })}
                sx={{ textTransform: "none", fontWeight: 700 }}
              >
                Back
              </Button>
            )}
            {input.allowSkip && (
              <Button
                size="small"
                disabled={disabled}
                startIcon={<SkipNextRoundedIcon />}
                onClick={() => onAction({ id: "skip", label: "Skip" })}
                sx={{ textTransform: "none", fontWeight: 700 }}
              >
                Skip
              </Button>
            )}
          </Stack>
          <Stack direction="row" sx={{ alignItems: "center" }}>
            {(input.example && !hasText) || touch ? null : (
              <Typography
                sx={{
                  fontSize: 11.5,
                  color: glass.inkMuted,
                  mr: 0.5,
                  display: { xs: "none", sm: "block" },
                }}
              >
                Enter to send{multiline ? " · Shift+Enter for new line" : ""}
              </Typography>
            )}
            {menu.length > 0 && (
              <>
                <IconButton
                  size="small"
                  aria-label="More options"
                  onClick={(e) => setAnchor(e.currentTarget)}
                >
                  <MoreVertRoundedIcon fontSize="small" />
                </IconButton>
                <Menu
                  anchorEl={anchor}
                  open={!!anchor}
                  onClose={() => setAnchor(null)}
                >
                  {menu.map((m) => (
                    <MenuItem
                      key={m.id}
                      disabled={disabled}
                      onClick={() => {
                        setAnchor(null);
                        onAction(m);
                      }}
                    >
                      {m.label}
                    </MenuItem>
                  ))}
                </Menu>
              </>
            )}
          </Stack>
        </Stack>
      )}
    </Box>
  );
};

export default Composer;
