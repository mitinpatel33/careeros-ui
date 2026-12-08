import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  IconButton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import ErrorRoundedIcon from "@mui/icons-material/ErrorRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import { TIER_THEME, glass } from "./glass";
import { formatINR, type Billing, type Plan } from "../../types/plans";
import type { PayStatus } from "../../hooks/usePayment";
import type { Quote } from "../../services/paymentsApi";

interface Props {
  open: boolean;
  plan: Plan | null;
  billing: Billing;
  status: PayStatus;
  error?: string;
  expiresAt?: string;
  onPay: () => void;
  onClose: () => void;
  quote?: Quote;
  quoting?: boolean;
  quoteError?: string;
}

const Row = ({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) => (
  <Stack
    direction="row"
    sx={{ justifyContent: "space-between", alignItems: "center", py: 0.8 }}
  >
    <Typography
      sx={{ fontSize: 14, color: glass.inkSoft, fontFamily: glass.fontFamily }}
    >
      {label}
    </Typography>
    <Typography
      sx={{
        fontSize: bold ? 22 : 14,
        fontWeight: bold ? 800 : 600,
        letterSpacing: bold ? "-0.02em" : 0,
        color: glass.ink,
        fontFamily: glass.fontFamily,
      }}
    >
      {value}
    </Typography>
  </Stack>
);

const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(n);

const CheckoutDialog = ({
  open,
  plan,
  billing,
  status,
  error,
  expiresAt,
  onPay,
  onClose,
  quote,
  quoting,
  quoteError,
}: Props) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));
  if (!plan) return null;

  const t = TIER_THEME[plan.id];
  const busy =
    status === "creating" || status === "checkout" || status === "verifying";
  const success = status === "success";
  const failed = status === "failed";
  const pending = status === "pending";
  const label =
    status === "creating"
      ? "Preparing secure checkout…"
      : status === "checkout"
        ? "Complete payment in the Razorpay window…"
        : "Confirming your payment…";

  const amountLabel = quote ? inr(quote.total) : formatINR(plan.price[billing]);
  const canPay = !!quote && !quoting;

  return (
    <Dialog
      open={open}
      onClose={busy ? undefined : onClose}
      fullScreen={fullScreen}
      fullWidth
      maxWidth="xs"
      slotProps={{
        paper: {
          sx: {
            borderRadius: fullScreen ? 0 : "28px",
            overflow: "hidden",
            backdropFilter: glass.backdropFilter,
            bgcolor: "rgba(255,255,255,.96)",
            boxShadow: `0 30px 70px -15px ${t.glow}`,
          },
        },
      }}
    >
      {/* header */}
      <Box
        sx={{
          background: t.gradient,
          color: "#fff",
          p: { xs: 2.5, sm: 3 },
          pt: { xs: "max(20px, env(safe-area-inset-top))", sm: 3 },
          pb: { xs: 3.5, sm: 4 },
          position: "relative",
          overflow: "hidden",
          "&::after": {
            content: '""',
            position: "absolute",
            right: -50,
            top: -50,
            width: 180,
            height: 180,
            borderRadius: "50%",
            background: "rgba(255,255,255,.14)",
          },
          "&::before": {
            content: '""',
            position: "absolute",
            right: 40,
            bottom: -70,
            width: 120,
            height: 120,
            borderRadius: "50%",
            background: "rgba(255,255,255,.1)",
          },
        }}
      >
        {!busy && (
          <IconButton
            onClick={onClose}
            aria-label="Close"
            sx={{
              position: "absolute",
              right: 10,
              top: 10,
              color: "#fff",
              zIndex: 1,
              bgcolor: "rgba(255,255,255,.16)",
              "&:hover": { bgcolor: "rgba(255,255,255,.28)" },
            }}
          >
            <CloseRoundedIcon />
          </IconButton>
        )}
        <Typography
          sx={{
            position: "relative",
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: 1.4,
            textTransform: "uppercase",
            opacity: 0.85,
            fontFamily: glass.fontFamily,
          }}
        >
          {success ? "Payment successful" : "Checkout"}
        </Typography>
        <Typography
          sx={{
            position: "relative",
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: "-0.02em",
            fontFamily: glass.fontFamily,
          }}
        >
          Career OS {plan.name}
        </Typography>
      </Box>

      {/* body – overlaps the header for a layered look */}
      <Box
        sx={{
          position: "relative",
          mt: -2,
          borderRadius: "22px 22px 0 0",
          bgcolor: "#fff",
          p: { xs: 2.5, sm: 3 },
          flex: 1,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {success ? (
          <Stack
            spacing={1.5}
            sx={{
              alignItems: "center",
              textAlign: "center",
              py: 3,
              flex: 1,
              justifyContent: "center",
            }}
          >
            <Box
              sx={{
                width: 96,
                height: 96,
                borderRadius: "50%",
                display: "grid",
                placeItems: "center",
                bgcolor: "#dcfce7",
                boxShadow: "0 0 0 10px rgba(220,252,231,.55)",
              }}
            >
              <CheckCircleRoundedIcon sx={{ fontSize: 64, color: "#16a34a" }} />
            </Box>
            <Typography
              sx={{
                fontSize: 22,
                fontWeight: 800,
                color: glass.ink,
                fontFamily: glass.fontFamily,
                letterSpacing: "-0.02em",
                mt: 1,
              }}
            >
              You&apos;re on {plan.name}!
            </Typography>
            <Typography
              sx={{
                color: glass.inkSoft,
                fontSize: 14,
                lineHeight: 1.6,
                fontFamily: glass.fontFamily,
              }}
            >
              {expiresAt
                ? `Active until ${new Date(expiresAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}.`
                : "Your plan is now active."}{" "}
              All {plan.name} templates are unlocked.
            </Typography>
            <Button
              variant="contained"
              onClick={onClose}
              sx={{
                mt: 1,
                borderRadius: "14px",
                textTransform: "none",
                fontWeight: 800,
                px: 5,
                py: 1.2,
                background: t.gradient,
                boxShadow: `0 10px 20px -6px ${t.glow}`,
              }}
            >
              Continue
            </Button>
          </Stack>
        ) : (
          <>
            <Box
              sx={{
                bgcolor: t.tint,
                border: `1px solid ${t.soft}`,
                borderRadius: "18px",
                p: 2,
                mb: 2,
              }}
            >
              <Row label="Plan" value={plan.name} />
              <Row
                label="Billing"
                value={billing === "yearly" ? "Yearly" : "Monthly"}
              />
              {quote && quote.credit > 0 && (
                <>
                  <Row label="Price" value={inr(quote.base)} />
                  <Row
                    label="Credit for unused days"
                    value={`− ${inr(quote.credit)}`}
                  />
                </>
              )}
              <Box
                sx={{
                  borderTop: `1px dashed ${glass.hairline}`,
                  my: 0.8,
                }}
              />
              <Row
                label="Total (incl. taxes)"
                value={quoting ? "…" : quote ? inr(quote.total) : "—"}
                bold
              />
            </Box>

            {quote?.kind === "renew" && quote.expiresAt && (
              <Typography
                sx={{
                  fontSize: 12.5,
                  color: glass.inkMuted,
                  mb: 2,
                  fontFamily: glass.fontFamily,
                }}
              >
                Adds time after your current expiry on{" "}
                {new Date(quote.expiresAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
                .
              </Typography>
            )}
            {quoteError && (
              <Typography
                role="alert"
                sx={{
                  fontSize: 13,
                  color: "#b91c1c",
                  mb: 2,
                  fontFamily: glass.fontFamily,
                }}
              >
                {quoteError}
              </Typography>
            )}

            {failed && (
              <Stack
                direction="row"
                spacing={1}
                sx={{
                  bgcolor: "#fef2f2",
                  border: "1px solid #fecaca",
                  color: "#b91c1c",
                  p: 1.5,
                  borderRadius: "14px",
                  mb: 2,
                  alignItems: "flex-start",
                }}
              >
                <ErrorRoundedIcon fontSize="small" />
                <Typography sx={{ fontSize: 13, fontFamily: glass.fontFamily }}>
                  {error ||
                    "Payment failed. If money was debited, check your plan before paying again."}
                </Typography>
              </Stack>
            )}
            {status === "cancelled" && (
              <Typography
                sx={{
                  fontSize: 13,
                  color: glass.inkMuted,
                  mb: 2,
                  fontFamily: glass.fontFamily,
                }}
              >
                Payment window closed.
              </Typography>
            )}

            {pending && (
              <Typography
                role="status"
                sx={{
                  fontSize: 13,
                  color: "#92400e",
                  bgcolor: "#fffbeb",
                  border: "1px solid #fde68a",
                  p: 1.5,
                  borderRadius: "14px",
                  mb: 2,
                  fontFamily: glass.fontFamily,
                }}
              >
                {error}
              </Typography>
            )}

            <Box sx={{ flex: 1 }} />

            <Button
              fullWidth
              variant="contained"
              size="large"
              disabled={busy || pending || !canPay}
              onClick={onPay}
              startIcon={
                busy ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <LockRoundedIcon />
                )
              }
              sx={{
                borderRadius: "16px",
                textTransform: "none",
                fontWeight: 800,
                py: 1.5,
                background: t.gradient,
                boxShadow: `0 12px 24px -8px ${t.glow}`,
                "&:hover": {
                  background: t.gradient,
                  filter: "brightness(1.06)",
                },
              }}
            >
              {busy
                ? label
                : failed || status === "cancelled"
                  ? `Retry · ${amountLabel}`
                  : `Pay ${amountLabel}`}
            </Button>
            <Typography
              sx={{
                fontSize: 11.5,
                color: glass.inkMuted,
                textAlign: "center",
                mt: 1.5,
                fontFamily: glass.fontFamily,
              }}
            >
              Secured by Razorpay · UPI · Cards · Netbanking · Wallets
            </Typography>
          </>
        )}
      </Box>
    </Dialog>
  );
};

export default CheckoutDialog;
