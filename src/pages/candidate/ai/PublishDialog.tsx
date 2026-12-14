import { useRef, useState } from "react";
import { Alert, Box, Button, CircularProgress, InputAdornment, Stack, TextField, Typography } from "@mui/material";
import RocketLaunchRoundedIcon from "@mui/icons-material/RocketLaunchRounded";
import ContentCopyRoundedIcon from "@mui/icons-material/ContentCopyRounded";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import toast from "react-hot-toast";
import { usePublishAiMutation, useLazyCheckAiSlugQuery } from "../../../services/aiBuilderApi";
import type { PlanId } from "../../../types/plans";
import { AI_GRADIENT, SLUG_RE, apiErr, gateReason } from "./aiUtils";
import DialogShell from "./DialogShell";
import type { AiReview } from "../../../types/aiBuilder";

interface Props {
  open: boolean;
  review: AiReview;
  defaultSlug: string;
  onClose: () => void;
  onUpgrade: (plan: PlanId) => void;
  onJump: (step: string) => void;
  onPublished: () => void;
}

type Avail = "idle" | "checking" | "free" | "taken";

const PublishDialog = ({ open, review, defaultSlug, onClose, onUpgrade, onJump, onPublished }: Props) => {
  const { permissions, analysis } = review;
  const [slug, setSlug] = useState(defaultSlug);
  const [avail, setAvail] = useState<Avail>("idle");
  const [url, setUrl] = useState<string | null>(null);
  const [publish, { isLoading }] = usePublishAiMutation();
  const [check] = useLazyCheckAiSlugQuery();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const valid = SLUG_RE.test(slug);
  const gate = permissions.publish;

  const onSlug = (raw: string) => {
    const v = raw.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 30);
    setSlug(v);
    clearTimeout(timer.current);
    if (!SLUG_RE.test(v)) return setAvail("idle");
    setAvail("checking");
    timer.current = setTimeout(async () => {
      try {
        const r = await check(v).unwrap();
        setAvail(r.available ? "free" : "taken");
      } catch {
        setAvail("idle"); // the server re-checks on publish anyway
      }
    }, 450);
    return undefined;
  };

  const doPublish = async () => {
    try {
      const r = await publish({ slug }).unwrap();
      setUrl(r.url ?? r.data?.publishedUrl);
      onPublished();
    } catch (e) {
      const er = apiErr(e);
      if (er.code === "PLAN_REQUIRED") onUpgrade((er.requiredPlan as PlanId) ?? "pro");
      else toast.error(er.message);
    }
  };

  const copy = async () => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy — select the link instead");
    }
  };

  return (
    <DialogShell open={open} onClose={onClose} title="Publish your resume" subtitle="Get a live link you can share anywhere">
      {url ? (
        <Stack spacing={2} sx={{ alignItems: "center", textAlign: "center", py: 1 }}>
          <CheckCircleRoundedIcon sx={{ fontSize: 64, color: "#16a34a" }} />
          <Typography sx={{ fontWeight: 800, fontSize: 20 }}>Your resume is live!</Typography>
          <Box sx={{ p: 1.5, borderRadius: "14px", bgcolor: "#f1f5f9", wordBreak: "break-all", fontWeight: 600, width: "100%" }}>{url}</Box>
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" startIcon={<ContentCopyRoundedIcon />} onClick={copy} sx={{ textTransform: "none", fontWeight: 700 }}>Copy link</Button>
            <Button variant="contained" component="a" href={url} target="_blank" rel="noopener noreferrer" startIcon={<OpenInNewRoundedIcon />} sx={{ textTransform: "none", fontWeight: 700, background: AI_GRADIENT }}>
              Open
            </Button>
          </Stack>
        </Stack>
      ) : !gate.allowed ? (
        <Stack spacing={2}>
          <Alert severity={gate.code === "PLAN_REQUIRED" ? "info" : "warning"}>{gateReason(gate)}</Alert>
          {gate.code !== "PLAN_REQUIRED" &&
            analysis.blockers.map((b) => (
              <Stack key={b.message} direction="row" sx={{ alignItems: "center", justifyContent: "space-between", gap: 1 }}>
                <Typography sx={{ fontSize: 14 }}>{b.message}</Typography>
                {b.step && (
                  <Button size="small" onClick={() => onJump(b.step as string)} sx={{ textTransform: "none", fontWeight: 800 }}>
                    Fix it
                  </Button>
                )}
              </Stack>
            ))}
          {gate.code === "PLAN_REQUIRED" && (
            <Button variant="contained" onClick={() => onUpgrade(gate.requiredPlan ?? "pro")} sx={{ textTransform: "none", fontWeight: 800, background: AI_GRADIENT, borderRadius: "12px", py: 1.2 }}>
              See plans
            </Button>
          )}
        </Stack>
      ) : (
        <Stack spacing={2}>
          <Typography sx={{ color: "text.secondary", fontSize: 14 }}>Choose the address for your public resume.</Typography>
          <TextField
            label="Your link"
            value={slug}
            onChange={(e) => onSlug(e.target.value)}
            error={avail === "taken" || (slug.length > 0 && !valid)}
            helperText={
              avail === "taken" ? "That link is taken — try another." : avail === "free" ? "Available" : "3–30 characters: lowercase letters, numbers and hyphens."
            }
            slotProps={{
              input: {
                startAdornment: <InputAdornment position="start">/resume/</InputAdornment>,
                endAdornment: avail === "checking" ? <CircularProgress size={18} /> : avail === "free" ? <CheckCircleRoundedIcon color="success" fontSize="small" /> : undefined,
              },
            }}
          />
          <Button
            variant="contained"
            size="large"
            disabled={!valid || avail === "taken" || isLoading}
            onClick={doPublish}
            startIcon={isLoading ? <CircularProgress size={18} color="inherit" /> : <RocketLaunchRoundedIcon />}
            sx={{ borderRadius: "14px", textTransform: "none", fontWeight: 800, py: 1.3, background: AI_GRADIENT }}
          >
            {isLoading ? "Publishing…" : "Publish now"}
          </Button>
        </Stack>
      )}
    </DialogShell>
  );
};

export default PublishDialog;
