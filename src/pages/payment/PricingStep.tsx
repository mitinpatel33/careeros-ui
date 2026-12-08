import { useEffect, useState, type ReactElement } from "react";
import {
    Box,
    Button,
    Chip,
    Stack,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from "@mui/material";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import RocketLaunchRoundedIcon from "@mui/icons-material/RocketLaunchRounded";
import WorkspacePremiumRoundedIcon from "@mui/icons-material/WorkspacePremiumRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import VerifiedUserRoundedIcon from "@mui/icons-material/VerifiedUserRounded";
import EventRepeatRoundedIcon from "@mui/icons-material/EventRepeatRounded";

import {
    PLANS,
    TIER_RANK,
    formatINR,
    yearlySavingPct,
    type Billing,
    type Plan,
    type PlanId,
} from "../../types/plans";
import { TIER_THEME, glass } from "./glass";
import { useRazorpay } from "../../hooks/usePayment";
import { useSubscription } from "../../hooks/useSubscription";
import CheckoutDialog from "./CheckoutDialog";

interface Props {
    user: { name: string; email: string; phone?: string };
    /** plan to emphasise, e.g. the tier of a locked template the user just tapped */
    highlight?: PlanId;
    onBack?: () => void;
    onDone?: () => void;
}

/* The layout adapts to the width of the panel it sits in (container queries), not the screen:
   < 560px  -> stacked cards (phones)
   560-899  -> one wide row per plan (info left, features right)
   >= 900   -> three equal columns */
const ROW = "@container (min-width: 560px) and (max-width: 899.98px)";
const WIDE = "@container (min-width: 900px)";

const TIER_ICON: Record<PlanId, ReactElement> = {
    free: <RocketLaunchRoundedIcon sx={{ fontSize: 20 }} />,
    pro: <WorkspacePremiumRoundedIcon sx={{ fontSize: 20 }} />,
    premium: <AutoAwesomeRoundedIcon sx={{ fontSize: 20 }} />,
};

const TRUST = [
    {
        icon: <VerifiedUserRoundedIcon sx={{ fontSize: 16 }} />,
        text: "Secured by Razorpay",
    },
    {
        icon: <BoltRoundedIcon sx={{ fontSize: 16 }} />,
        text: "Instant activation",
    },
    {
        icon: <EventRepeatRoundedIcon sx={{ fontSize: 16 }} />,
        text: "One-time, no auto-renewal",
    },
];

const PricingStep = ({ user, highlight, onBack, onDone }: Props) => {
    const { sub, plan: current } = useSubscription();
    const [billing, setBilling] = useState<Billing>("monthly");
    const [selected, setSelected] = useState<Plan | null>(null);
    const {
        pay,
        status,
        error,
        result,
        reset,
        quote,
        quoting,
        quoteError,
        fetchQuote,
        recovered,
    } = useRazorpay(user);

    const [picked, setPicked] = useState<PlanId>(highlight ?? "pro");

    useEffect(() => {
        if (highlight) setPicked(highlight);
    }, [highlight]);

    const openCheckout = (p: Plan) => {
        setSelected(p);
        void fetchQuote(p.id, billing);
    };

    const closeDialog = () => {
        const wasSuccess = status === "success";
        setSelected(null);
        reset();
        if (wasSuccess) onDone?.();
    };

    const gradientOn =
        "linear-gradient(135deg,#60a5fa 0%,#2563eb 55%,#1d4ed8 100%)";

    return (
        <Box
            sx={{
                position: "relative",
                width: "100%",
                p: { xs: 1.5, sm: 2.5, md: 3.5 },
                bgcolor: glass.containerBg,
                backdropFilter: glass.backdropFilter,
                WebkitBackdropFilter: glass.backdropFilter,
                border: glass.border,
                borderRadius: { xs: "20px", md: "28px" },
                boxShadow:
                    "0 20px 50px -12px rgba(37, 99, 235, 0.14), inset 0 1px 0 rgba(255,255,255,.9)",
                overflow: "hidden",
                /* soft colour blooms behind the content */
                "&::before": {
                    content: '""',
                    position: "absolute",
                    top: -120,
                    left: "50%",
                    width: 520,
                    height: 260,
                    transform: "translateX(-50%)",
                    background:
                        "radial-gradient(closest-side, rgba(96,165,250,.28), transparent)",
                    pointerEvents: "none",
                },
                "& > *": { position: "relative" },
            }}
        >
            {/* header */}
            <Stack sx={{ alignItems: "center", mb: 2.5 }}>
                <Chip
                    size="small"
                    icon={
                        <AutoAwesomeRoundedIcon
                            sx={{ fontSize: "14px !important", color: "#2563eb !important" }}
                        />
                    }
                    label="Pricing"
                    sx={{
                        mb: 1.25,
                        height: 26,
                        fontWeight: 800,
                        fontSize: 12,
                        letterSpacing: 0.4,
                        color: "#1d4ed8",
                        bgcolor: "rgba(219,234,254,.9)",
                        border: "1px solid rgba(147,197,253,.7)",
                        fontFamily: glass.fontFamily,
                    }}
                />
                <Typography
                    align="center"
                    sx={{
                        fontWeight: 800,
                        fontFamily: glass.fontFamily,
                        fontSize: { xs: 24, md: 32 },
                        letterSpacing: "-0.02em",
                        lineHeight: 1.15,
                        background:
                            "linear-gradient(135deg,#1e3a8a 0%,#2563eb 60%,#7c3aed 100%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                    }}
                >
                    Choose your plan
                </Typography>
                <Typography
                    align="center"
                    sx={{
                        color: glass.inkMuted,
                        mt: 0.75,
                        fontFamily: glass.fontFamily,
                        fontWeight: 500,
                        fontSize: { xs: 13, md: 14.5 },
                        maxWidth: 440,
                    }}
                >
                    Unlock every template and publish your profile with your own link.
                </Typography>
            </Stack>

            {/* payment recovered after a reload */}
            {recovered && (
                <Typography
                    role="status"
                    align="center"
                    sx={{ mb: 2, fontSize: 13, color: "#15803d", fontWeight: 700 }}
                >
                    Your earlier payment was confirmed and your plan is active.
                </Typography>
            )}

            {/* billing toggle */}
            <Stack sx={{ alignItems: "center", mb: { xs: 2.5, md: 3.5 } }}>
                <ToggleButtonGroup
                    exclusive
                    value={billing}
                    onChange={(_, v: Billing | null) => v && setBilling(v)}
                    sx={{
                        bgcolor: "rgba(255,255,255,.85)",
                        borderRadius: "999px",
                        p: 0.5,
                        width: { xs: "100%", sm: "auto" },
                        maxWidth: 380,
                        boxShadow:
                            "inset 0 0 0 1px rgba(148,163,184,.28), 0 6px 16px rgba(15,23,42,.05)",
                    }}
                >
                    {(["monthly", "yearly"] as const).map((b) => (
                        <ToggleButton
                            key={b}
                            value={b}
                            sx={{
                                flex: 1,
                                border: 0,
                                borderRadius: "999px !important",
                                textTransform: "none",
                                fontWeight: 700,
                                px: 3,
                                py: 0.9,
                                fontFamily: glass.fontFamily,
                                gap: 1,
                                color: glass.inkMuted,
                                transition: "all .2s",
                                "&.Mui-selected": {
                                    color: "#fff",
                                    background: gradientOn,
                                    boxShadow: "0 6px 16px rgba(37,99,235,.38)",
                                },
                                "&.Mui-selected:hover": { background: gradientOn },
                            }}
                        >
                            {b === "monthly" ? "Monthly" : "Yearly"}
                            {b === "yearly" && (
                                <Chip
                                    size="small"
                                    label="Save 17%"
                                    sx={{
                                        height: 20,
                                        fontSize: 11,
                                        fontWeight: 800,
                                        bgcolor:
                                            billing === "yearly"
                                                ? "rgba(255,255,255,.95)"
                                                : "#dcfce7",
                                        color: "#15803d",
                                    }}
                                />
                            )}
                        </ToggleButton>
                    ))}
                </ToggleButtonGroup>
            </Stack>

            {/* plans – the wrapper is the query container */}
            <Box sx={{ containerType: "inline-size" }}>
                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: "1fr",
                        gap: 2,
                        alignItems: "stretch",
                        [WIDE]: {
                            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                            gap: 2.5,
                        },
                    }}
                >
                    {PLANS.map((p) => {
                        const t = TIER_THEME[p.id];
                        const isFree = p.id === "free";
                        const isCurrent = current === p.id;
                        const owned = isFree || TIER_RANK[current] > TIER_RANK[p.id]; // lower plans are "included"
                        const canRenew = !isFree && isCurrent;
                        const emphasised = picked === p.id;
                        const badge =
                            highlight === p.id ? "Needed" : p.popular ? "Most popular" : null;
                        const price = p.price[billing];

                        const sub2 =
                            price === 0
                                ? "No card needed"
                                : billing === "yearly"
                                    ? `≈ ${formatINR(Math.round(price / 12))}/month · ${yearlySavingPct(p)}% off`
                                    : "Billed monthly";

                        return (
                            <Box
                                key={p.id}
                                onClick={() => setPicked(p.id)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) =>
                                    (e.key === "Enter" || e.key === " ") && setPicked(p.id)
                                }
                                aria-pressed={emphasised}
                                sx={{
                                    position: "relative",
                                    display: "grid",
                                    gridTemplateColumns: "1fr",
                                    gridTemplateRows: "auto 1fr",
                                    boxSizing: "border-box",
                                    cursor: "pointer",
                                    p: { xs: 2, md: 2.5 },
                                    borderRadius: "22px",
                                    border: "2px solid transparent",
                                    /* gradient outline when selected, hairline otherwise */
                                    background: emphasised
                                        ? `linear-gradient(180deg, ${t.tint} 0%, rgba(255,255,255,.92) 55%) padding-box, ${t.gradient} border-box`
                                        : `${glass.cardBg} padding-box, linear-gradient(${glass.hairline}, ${glass.hairline}) border-box`,
                                    backdropFilter: glass.backdropFilter,
                                    boxShadow: emphasised
                                        ? `0 18px 36px -8px ${t.glow}`
                                        : "0 4px 14px rgba(15,23,42,.04)",
                                    transition: "box-shadow .25s, transform .25s",
                                    outline: "none",
                                    "&:hover": {
                                        boxShadow: `0 20px 40px -10px ${t.glow}`,
                                        transform: "translateY(-3px)",
                                    },
                                    "&:focus-visible": {
                                        boxShadow: `0 0 0 3px ${t.soft}, 0 18px 36px -8px ${t.glow}`,
                                    },
                                    [ROW]: {
                                        gridTemplateColumns: "minmax(220px, 260px) 1fr",
                                        gridTemplateRows: "auto",
                                        columnGap: 3,
                                        alignItems: "center",
                                    },
                                }}
                            >
                                {badge && (
                                    <Chip
                                        size="small"
                                        label={badge}
                                        sx={{
                                            position: "absolute",
                                            top: -11,
                                            right: 18,
                                            height: 22,
                                            background: t.gradient,
                                            color: "#fff",
                                            fontWeight: 800,
                                            fontSize: 11,
                                            letterSpacing: 0.3,
                                            boxShadow: `0 6px 14px ${t.glow}`,
                                        }}
                                    />
                                )}

                                {/* info: icon, name, tagline, price, button – identical structure in every card */}
                                <Box sx={{ display: "flex", flexDirection: "column" }}>
                                    <Stack
                                        direction="row"
                                        spacing={1.25}
                                        sx={{ alignItems: "center" }}
                                    >
                                        <Box
                                            sx={{
                                                width: 38,
                                                height: 38,
                                                borderRadius: "12px",
                                                display: "grid",
                                                placeItems: "center",
                                                color: "#fff",
                                                background: t.gradient,
                                                boxShadow: `0 8px 16px -4px ${t.glow}`,
                                            }}
                                        >
                                            {TIER_ICON[p.id]}
                                        </Box>
                                        <Typography
                                            sx={{
                                                flex: 1,
                                                fontWeight: 800,
                                                fontSize: 18,
                                                color: glass.ink,
                                                fontFamily: glass.fontFamily,
                                                letterSpacing: "-0.01em",
                                            }}
                                        >
                                            {p.name}
                                        </Typography>
                                        {/* radio-style selected indicator */}
                                        <Box
                                            sx={{
                                                width: 22,
                                                height: 22,
                                                borderRadius: "50%",
                                                display: "grid",
                                                placeItems: "center",
                                                transition: "all .2s",
                                                border: `2px solid ${emphasised ? t.c : "rgba(148,163,184,.6)"}`,
                                                bgcolor: emphasised ? t.c : "transparent",
                                                color: "#fff",
                                            }}
                                        >
                                            {emphasised && <CheckRoundedIcon sx={{ fontSize: 14 }} />}
                                        </Box>
                                    </Stack>

                                    <Typography
                                        sx={{
                                            color: glass.inkMuted,
                                            fontSize: 13,
                                            lineHeight: 1.45,
                                            mt: 1.25,
                                            fontFamily: glass.fontFamily,
                                            [WIDE]: { minHeight: 38 },
                                        }}
                                    >
                                        {p.tagline}
                                    </Typography>

                                    <Stack
                                        direction="row"
                                        sx={{ alignItems: "baseline", columnGap: 0.75, mt: 1.5 }}
                                    >
                                        <Typography
                                            sx={{
                                                fontWeight: 800,
                                                fontSize: { xs: 34, md: 40 },
                                                color: t.c,
                                                fontFamily: glass.fontFamily,
                                                lineHeight: 1.05,
                                                letterSpacing: "-0.03em",
                                            }}
                                        >
                                            {price === 0 ? "₹0" : formatINR(price)}
                                        </Typography>
                                        <Typography
                                            sx={{
                                                color: glass.inkMuted,
                                                fontSize: 13,
                                                fontWeight: 600,
                                            }}
                                        >
                                            {price === 0
                                                ? "forever"
                                                : billing === "monthly"
                                                    ? "/ month"
                                                    : "/ year"}
                                        </Typography>
                                    </Stack>
                                    <Typography
                                        sx={{
                                            color: price === 0 ? glass.inkMuted : "#15803d",
                                            fontSize: 12,
                                            fontWeight: 700,
                                            minHeight: 18,
                                            mt: 0.5,
                                            mb: 1.75,
                                            fontFamily: glass.fontFamily,
                                        }}
                                    >
                                        {sub2}
                                    </Typography>

                                    <Button
                                        fullWidth
                                        variant={owned ? "outlined" : "contained"}
                                        disabled={owned}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            openCheckout(p);
                                        }}
                                        startIcon={
                                            owned ? (
                                                <CheckRoundedIcon sx={{ fontSize: 18 }} />
                                            ) : (
                                                <LockRoundedIcon sx={{ fontSize: 16 }} />
                                            )
                                        }
                                        sx={{
                                            height: 46,
                                            borderRadius: "14px",
                                            textTransform: "none",
                                            fontWeight: 800,
                                            fontFamily: glass.fontFamily,
                                            fontSize: 14.5,
                                            ...(owned
                                                ? {}
                                                : {
                                                    background: t.gradient,
                                                    boxShadow: `0 10px 20px -6px ${t.glow}`,
                                                    "&:hover": {
                                                        background: t.gradient,
                                                        filter: "brightness(1.06)",
                                                    },
                                                }),
                                        }}
                                    >
                                        {isFree
                                            ? isCurrent
                                                ? "Current plan"
                                                : "Included"
                                            : canRenew
                                                ? "Renew"
                                                : owned
                                                    ? "Included"
                                                    : `Get ${p.name}`}
                                    </Button>
                                </Box>

                                {/* features */}
                                <Stack
                                    spacing={1.2}
                                    sx={{
                                        mt: 2.25,
                                        pt: 2.25,
                                        borderTop: `1px dashed ${glass.hairline}`,
                                        [ROW]: {
                                            mt: 0,
                                            pt: 0,
                                            borderTop: "none",
                                            pl: 3,
                                            borderLeft: `1px dashed ${glass.hairline}`,
                                            alignSelf: "stretch",
                                            justifyContent: "center",
                                        },
                                    }}
                                >
                                    <Typography
                                        sx={{
                                            fontSize: 11,
                                            fontWeight: 800,
                                            letterSpacing: 1,
                                            textTransform: "uppercase",
                                            color: t.c,
                                            fontFamily: glass.fontFamily,
                                        }}
                                    >
                                        {p.id === "free"
                                            ? "Includes"
                                            : p.id === "pro"
                                                ? "Everything in Free, plus"
                                                : "Everything in Pro, plus"}
                                    </Typography>
                                    {p.features.map((f) => (
                                        <Stack
                                            key={f}
                                            direction="row"
                                            spacing={1.25}
                                            sx={{ alignItems: "flex-start" }}
                                        >
                                            <Box
                                                sx={{
                                                    width: 20,
                                                    height: 20,
                                                    borderRadius: "50%",
                                                    bgcolor: t.soft,
                                                    color: t.c,
                                                    display: "grid",
                                                    placeItems: "center",
                                                    flexShrink: 0,
                                                }}
                                            >
                                                <CheckRoundedIcon sx={{ fontSize: 14 }} />
                                            </Box>
                                            <Typography
                                                sx={{
                                                    fontSize: 13.5,
                                                    lineHeight: 1.45,
                                                    color: "#334155",
                                                    fontFamily: glass.fontFamily,
                                                    fontWeight: 500,
                                                }}
                                            >
                                                {f}
                                            </Typography>
                                        </Stack>
                                    ))}
                                </Stack>
                            </Box>
                        );
                    })}
                </Box>
            </Box>

            {/* trust strip */}
            <Stack
                direction="row"
                sx={{
                    mt: 3.5,
                    flexWrap: "wrap",
                    justifyContent: "center",
                    gap: { xs: 1, sm: 1.5 },
                }}
            >
                {TRUST.map((x) => (
                    <Stack
                        key={x.text}
                        direction="row"
                        spacing={0.75}
                        sx={{
                            alignItems: "center",
                            px: 1.5,
                            py: 0.6,
                            borderRadius: "999px",
                            color: "#334155",
                            fontSize: 12.5,
                            fontWeight: 600,
                            fontFamily: glass.fontFamily,
                            bgcolor: "rgba(255,255,255,.7)",
                            border: "1px solid rgba(255,255,255,.9)",
                            boxShadow: "0 2px 8px rgba(15,23,42,.04)",
                            "& svg": { color: "#2563eb" },
                        }}
                    >
                        {x.icon}
                        <span>{x.text}</span>
                    </Stack>
                ))}
            </Stack>
            <Typography
                align="center"
                sx={{
                    mt: 1.25,
                    fontSize: 12,
                    color: glass.inkMuted,
                    fontFamily: glass.fontFamily,
                }}
            >
                Pay with UPI, cards &amp; netbanking
            </Typography>

            {sub?.expiresAt && current !== "free" && (
                <Typography
                    align="center"
                    sx={{
                        mt: 1,
                        fontSize: 12.5,
                        color: glass.inkSoft,
                        fontFamily: glass.fontFamily,
                    }}
                >
                    Your {current} plan is active until{" "}
                    {new Date(sub.expiresAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                    })}
                    .
                </Typography>
            )}

            {onBack && (
                <Stack
                    direction="row"
                    sx={{ mt: { xs: 2.5, md: 3.5 }, justifyContent: "flex-start" }}
                >
                    <Button
                        variant="outlined"
                        onClick={onBack}
                        sx={{
                            minWidth: 100,
                            height: 40,
                            borderRadius: "12px",
                            textTransform: "none",
                            fontWeight: 700,
                            color: "#1d4ed8",
                            borderColor: "rgba(147,197,253,.9)",
                            bgcolor: "rgba(255,255,255,.7)",
                        }}
                    >
                        Back
                    </Button>
                </Stack>
            )}

            <CheckoutDialog
                open={!!selected}
                plan={selected}
                billing={billing}
                status={status}
                error={error}
                expiresAt={result?.expiresAt}
                quote={quote}
                quoting={quoting}
                quoteError={quoteError}
                onPay={() => selected && void pay(selected.id, billing)}
                onClose={closeDialog}
            />
        </Box>
    );
};

export default PricingStep;