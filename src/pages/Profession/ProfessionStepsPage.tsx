import { useMemo, useState } from "react";
import {
    Box,
    Button,
    Checkbox,
    Chip,
    Paper,
    Stack,
    Typography,
    alpha,
} from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useProfession } from "./UseProfession";
import {
    COMMON_STEPS_AFTER,
    COMMON_STEPS_BEFORE,
    STEP_CATALOG,
    getOptionalSteps,
    getProfession,
    sanitizeSelection,
    type StepMeta,
} from "./ProfessionConfig";

const FONT = "'Plus Jakarta Sans', sans-serif";
const T = {
    title: "#1d4ed8",
    subtitle: "#3b82f6",
    icon: "#2563eb",
    gradient: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
    shadow: "0 8px 20px rgba(37, 99, 235, 0.35)",
    soft: "0 10px 30px -5px rgba(37, 99, 235, 0.08)",
};
const glass = {
    bgcolor: "rgba(255, 255, 255, 0.65)",
    backdropFilter: "blur(16px)",
    WebkitBackdropFilter: "blur(16px)",
    border: "1px solid rgba(255, 255, 255, 0.8)",
};

const COMMON_TITLES = [...COMMON_STEPS_BEFORE, ...COMMON_STEPS_AFTER].map(
    (k) => STEP_CATALOG[k].title,
);

const ProfessionStepsPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const {
        profession: saved,
        selectedSteps: savedSteps,
        saveSelection,
        isSaving,
        isLoading,
    } = useProfession();

    const target = getProfession(location.state?.profession ?? saved);
    const isChange = Boolean(location.state?.change);

    const initial = useMemo(
        () =>
            target
                ? target.id === saved && savedSteps
                    ? sanitizeSelection(target.id, savedSteps)
                    : target.defaultSteps
                : [],
        [target, saved, savedSteps],
    );
    const [picked, setPicked] = useState<string[] | null>(null);
    const [error, setError] = useState("");

    const options = useMemo<StepMeta[]>(
        () => getOptionalSteps(target?.id),
        [target],
    );

    if (!target) {
        return isLoading ? null : <Navigate to="/candidate/profession" replace />;
    }

    const selection = picked ?? initial;
    const selectedSet = new Set(selection);

    const toggle = (key: string) =>
        setPicked((prev) => {
            const base = prev ?? initial;
            return base.includes(key) ? base.filter((k) => k !== key) : [...base, key];
        });

    const handleContinue = async () => {
        setError("");
        try {
            await saveSelection(target.id, selection);
            navigate("/candidate/profile", {
                replace: true,
                state: { step: "personal", openSteps: isChange },
            });
        } catch {
            setError("Could not save your selection. Please try again.");
        }
    };

    const TargetIcon = target.icon;

    return (
        <Box sx={{ width: "100%", minHeight: "100%", overflowX: "hidden" }}>
            <Paper
                elevation={0}
                sx={{
                    ...glass,
                    p: { xs: 2, md: 3 },
                    mb: 2,
                    borderRadius: "24px",
                    boxShadow: T.soft,
                }}
            >
                <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
                    <Box
                        sx={{
                            flexShrink: 0,
                            width: 52,
                            height: 52,
                            borderRadius: "16px",
                            display: "grid",
                            placeItems: "center",
                            color: "#fff",
                            bgcolor: target.accent,
                            boxShadow: `0 8px 18px ${alpha(target.accent, 0.4)}`,
                        }}
                    >
                        <TargetIcon />
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                        <Typography
                            component="h1"
                            sx={{
                                fontFamily: FONT,
                                fontWeight: 800,
                                color: T.title,
                                fontSize: { xs: 20, sm: 26 },
                                lineHeight: 1.2,
                            }}
                        >
                            Choose your sections
                        </Typography>
                        <Typography
                            sx={{
                                fontFamily: FONT,
                                fontWeight: 600,
                                color: T.subtitle,
                                fontSize: { xs: 12.5, sm: 14 },
                                mt: 0.5,
                            }}
                        >
                            {target.title} · pick the extra sections you want on your profile
                            and resume.
                        </Typography>
                    </Box>
                </Stack>

                <Typography
                    sx={{
                        fontFamily: FONT,
                        fontWeight: 700,
                        fontSize: 13,
                        color: T.title,
                        mt: 2.5,
                        mb: 1,
                    }}
                >
                    Included for everyone
                </Typography>
                <Stack direction="row" sx={{ flexWrap: "wrap", gap: 0.75 }}>
                    {COMMON_TITLES.map((title) => (
                        <Chip
                            key={title}
                            size="small"
                            icon={<LockRoundedIcon sx={{ fontSize: 13 }} />}
                            label={title}
                            sx={{
                                fontWeight: 600,
                                bgcolor: alpha(T.icon, 0.08),
                                color: T.title,
                            }}
                        />
                    ))}
                </Stack>
            </Paper>

            <Typography
                sx={{
                    fontFamily: FONT,
                    fontWeight: 700,
                    fontSize: 14,
                    color: T.title,
                    mb: 1.25,
                    px: 0.5,
                }}
            >
                {target.title} sections ({selection.length} of {options.length}{" "}
                selected)
            </Typography>
            <Box
                role="group"
                aria-label="Optional sections"
                sx={{
                    display: "grid",
                    gap: { xs: 1.25, sm: 2 },
                    gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(2, minmax(0, 1fr))",
                        lg: "repeat(3, minmax(0, 1fr))",
                    },
                }}
            >
                {options.map((s) => {
                    const active = selectedSet.has(s.key);
                    const Icon = s.icon;
                    return (
                        <Paper
                            key={s.key}
                            elevation={0}
                            onClick={() => toggle(s.key)}
                            sx={{
                                ...glass,
                                cursor: "pointer",
                                userSelect: "none",
                                p: 1.75,
                                borderRadius: "18px",
                                display: "flex",
                                alignItems: "center",
                                gap: 1.5,
                                bgcolor: active ? "rgba(255,255,255,0.96)" : glass.bgcolor,
                                border: `1.5px solid ${active ? target.accent : "rgba(255,255,255,0.8)"}`,
                                boxShadow: active
                                    ? `0 12px 28px -6px ${alpha(target.accent, 0.3)}`
                                    : T.soft,
                                transition:
                                    "border-color .2s, box-shadow .2s, background-color .2s",
                                "&:hover": {
                                    boxShadow: `0 14px 30px -8px ${alpha(target.accent, 0.3)}`,
                                },
                            }}
                        >
                            <Box
                                sx={{
                                    flexShrink: 0,
                                    width: 42,
                                    height: 42,
                                    borderRadius: "13px",
                                    display: "grid",
                                    placeItems: "center",
                                    color: active ? "#fff" : target.accent,
                                    bgcolor: active ? target.accent : alpha(target.accent, 0.12),
                                    transition: "background-color .2s, color .2s",
                                }}
                            >
                                <Icon sx={{ fontSize: 22 }} />
                            </Box>
                            <Box sx={{ minWidth: 0, flex: 1 }}>
                                <Typography
                                    noWrap
                                    sx={{
                                        fontFamily: FONT,
                                        fontWeight: 700,
                                        fontSize: 14.5,
                                        color: T.title,
                                    }}
                                >
                                    {s.title}
                                </Typography>
                                <Typography
                                    noWrap
                                    sx={{
                                        fontFamily: FONT,
                                        fontSize: 12,
                                        color: "text.secondary",
                                    }}
                                >
                                    {s.subtitle}
                                </Typography>
                            </Box>
                            <Checkbox
                                checked={active}
                                onClick={(e) => e.stopPropagation()}
                                onChange={() => toggle(s.key)}
                                slotProps={{ input: { "aria-label": s.title } }}
                                sx={{
                                    color: alpha(target.accent, 0.5),
                                    "&.Mui-checked": { color: target.accent },
                                }}
                            />
                        </Paper>
                    );
                })}
            </Box>

            <Paper
                elevation={0}
                sx={{
                    ...glass,
                    position: "sticky",
                    bottom: 12,
                    zIndex: 10,
                    mt: 3,
                    p: { xs: 1.5, sm: 2 },
                    borderRadius: "20px",
                    boxShadow: "0 10px 30px -5px rgba(37, 99, 235, 0.18)",
                }}
            >
                <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={1.5}
                    sx={{
                        justifyContent: "space-between",
                        alignItems: { xs: "stretch", sm: "center" },
                    }}
                >
                    <Typography
                        sx={{
                            fontFamily: FONT,
                            fontSize: 13,
                            color: error ? "error.main" : "text.secondary",
                            fontWeight: 600,
                        }}
                    >
                        {error ||
                            "Unticked sections are hidden, not deleted. You can change this anytime."}
                    </Typography>
                    <Stack direction="row" spacing={1.25}>
                        <Button
                            variant="outlined"
                            startIcon={<ArrowBackRoundedIcon />}
                            onClick={() =>
                                navigate("/candidate/profession", {
                                    state: { change: isChange },
                                })
                            }
                            sx={{
                                flex: { xs: 1, sm: "none" },
                                borderRadius: "14px",
                                textTransform: "none",
                                fontFamily: FONT,
                                fontWeight: 700,
                                color: T.title,
                                borderColor: "rgba(59, 130, 246, 0.4)",
                            }}
                        >
                            Back
                        </Button>
                        <Button
                            variant="contained"
                            disabled={isSaving}
                            onClick={handleContinue}
                            endIcon={<ArrowForwardRoundedIcon />}
                            sx={{
                                flex: { xs: 1, sm: "none" },
                                background: T.gradient,
                                boxShadow: T.shadow,
                                borderRadius: "14px",
                                textTransform: "none",
                                fontFamily: FONT,
                                fontWeight: 700,
                                px: 3.5,
                                py: 1.1,
                            }}
                        >
                            {isSaving ? "Saving…" : "Continue"}
                        </Button>
                    </Stack>
                </Stack>
            </Paper>
        </Box>
    );
};

export default ProfessionStepsPage;