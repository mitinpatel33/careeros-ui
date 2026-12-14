import { useMemo, useState } from "react";
import { Box, Button, Chip, Grid, Stack, Typography } from "@mui/material";
import LockRoundedIcon from "@mui/icons-material/Lock";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import toast from "react-hot-toast";
import {
  DEFAULT_TEMPLATE_ID,
  TEMPLATE_THEMES,
  VISIBLE_TEMPLATES,
  type TemplateTheme,
} from "../../../components/templates/NewTemplate/registry";
import { canUseTemplate, tierOf } from "../../../components/templates/templateAccess";
import { getPlan, type PlanId } from "../../../types/plans";
import { TIER_THEME, glass } from "../../payment/glass";
import { useSaveAiTemplateMutation } from "../../../services/aiBuilderApi";
import { AI_GRADIENT, apiErr } from "./aiUtils";
import DialogShell from "./DialogShell";
import ResumeThumb from "./ResumeThumb";
import type { AiReview } from "../../../types/aiBuilder";

interface Props {
  open: boolean;
  plan: PlanId;
  data: unknown;
  template: AiReview["template"];
  onClose: () => void;
  onSaved: (templateId: string) => void;
  onUpgrade: (plan: PlanId) => void;
}

const TemplateDialog = ({ open, plan, data, template, onClose, onSaved, onUpgrade }: Props) => {
  const [save, { isLoading }] = useSaveAiTemplateMutation();
  const [selected, setSelected] = useState<string>(template.current ?? template.recommended ?? DEFAULT_TEMPLATE_ID);
  const [theme, setTheme] = useState<TemplateTheme | "All">("All");

  const aiPick = template.recommendedLocked?.id ?? template.recommended;
  const list = useMemo(() => {
    const filtered = theme === "All" ? VISIBLE_TEMPLATES : VISIBLE_TEMPLATES.filter((t) => t.theme === theme);
    // AI pick first
    return [...filtered].sort((a, b) => Number(b.id === aiPick) - Number(a.id === aiPick));
  }, [theme, aiPick]);

  const locked = !canUseTemplate(plan, selected);

  const confirm = async () => {
    if (locked) return onUpgrade(tierOf(selected));
    try {
      await save({ templateId: selected }).unwrap();
      toast.success("Template saved");
      onSaved(selected);
    } catch (e) {
      const er = apiErr(e);
      if (er.code === "PLAN_REQUIRED") onUpgrade((er.requiredPlan as PlanId) ?? tierOf(selected));
      else toast.error(er.message);
    }
    return undefined;
  };

  return (
    <DialogShell
      open={open}
      onClose={onClose}
      maxWidth="lg"
      title="Choose your template"
      subtitle="Previewed with your own details"
      footer={
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
          <Button onClick={onClose} sx={{ textTransform: "none", fontWeight: 700 }}>Cancel</Button>
          <Button
            variant="contained"
            disabled={isLoading}
            onClick={confirm}
            startIcon={locked ? <LockRoundedIcon /> : undefined}
            sx={{
              borderRadius: "12px",
              textTransform: "none",
              fontWeight: 800,
              px: 3,
              background: locked ? TIER_THEME[tierOf(selected)].gradient : AI_GRADIENT,
            }}
          >
            {isLoading ? "Saving…" : locked ? `Upgrade to ${getPlan(tierOf(selected)).name}` : "Use this template"}
          </Button>
        </Stack>
      }
    >
      <Stack direction="row" sx={{ gap: 1, mb: 2, overflowX: "auto", flexWrap: { xs: "nowrap", sm: "wrap" }, "& .MuiChip-root": { flexShrink: 0 } }}>
        {[{ theme: "All" as const, accent: "#64748b" }, ...TEMPLATE_THEMES].map(({ theme: name, accent }) => (
          <Chip
            key={name}
            label={name}
            onClick={() => setTheme(name)}
            icon={name === "All" ? undefined : <Box sx={{ width: 12, height: 12, borderRadius: "50%", bgcolor: accent, ml: "10px !important" }} />}
            sx={{
              fontWeight: 700,
              color: theme === name ? "#fff" : "#334155",
              bgcolor: theme === name ? "#4f46e5" : "rgba(241,245,249,.9)",
              "&:hover": { bgcolor: theme === name ? "#4338ca" : "#e2e8f0" },
            }}
          />
        ))}
      </Stack>

      <Grid container spacing={{ xs: 1.5, sm: 2.5 }}>
        {list.map((t, i) => {
          const isSel = selected === t.id;
          const isLocked = !canUseTemplate(plan, t.id);
          const tier = tierOf(t.id);
          return (
            <Grid key={t.id} size={{ xs: 6, sm: 4, md: 3 }}>
              <Box
                role="button"
                tabIndex={0}
                aria-pressed={isSel}
                aria-label={`${t.name}${isLocked ? `, requires ${getPlan(tier).name}` : ""}`}
                onClick={() => setSelected(t.id)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSelected(t.id)}
                sx={{
                  position: "relative",
                  cursor: "pointer",
                  p: 0.75,
                  borderRadius: "16px",
                  outline: "none",
                  bgcolor: isSel ? "rgba(238,242,255,.9)" : "rgba(255,255,255,.7)",
                  border: isSel ? "2px solid #4f46e5" : glass.border,
                  boxShadow: isSel ? "0 10px 24px rgba(79,70,229,.25)" : "0 3px 10px rgba(0,0,0,.04)",
                  "&:focus-visible": { boxShadow: "0 0 0 3px rgba(99,102,241,.4)" },
                }}
              >
                <ResumeThumb Component={t.Component} data={data} priority={i < 4} />
                {t.id === aiPick && (
                  <Chip
                    size="small"
                    icon={<AutoAwesomeRoundedIcon sx={{ fontSize: "13px !important", color: "#fff !important" }} />}
                    label="AI pick"
                    sx={{ position: "absolute", top: 10, left: 10, height: 22, fontWeight: 800, fontSize: 11, color: "#fff", background: AI_GRADIENT }}
                  />
                )}
                {isLocked && (
                  <Chip
                    size="small"
                    icon={<LockRoundedIcon sx={{ fontSize: "13px !important", color: "#fff !important" }} />}
                    label={getPlan(tier).name}
                    sx={{ position: "absolute", top: 10, right: 10, height: 22, fontWeight: 800, fontSize: 11, color: "#fff", background: TIER_THEME[tier].gradient }}
                  />
                )}
                {isSel && !isLocked && <CheckCircleRoundedIcon sx={{ position: "absolute", bottom: 40, right: 12, fontSize: 28, color: "#4f46e5", bgcolor: "#fff", borderRadius: "50%" }} />}
                <Typography noWrap sx={{ fontWeight: 700, fontSize: 13, px: 0.5, pt: 0.75, color: isSel ? "#3730a3" : "#0f172a" }}>
                  {t.name}
                </Typography>
              </Box>
            </Grid>
          );
        })}
      </Grid>
    </DialogShell>
  );
};

export default TemplateDialog;
