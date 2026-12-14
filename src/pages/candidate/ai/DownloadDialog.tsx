import { Box, Button, CircularProgress, Stack, Typography } from "@mui/material";
import PictureAsPdfRoundedIcon from "@mui/icons-material/PictureAsPdfRounded";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import toast from "react-hot-toast";
import { useExportAiResumeMutation } from "../../../services/aiBuilderApi";
import type { PlanId } from "../../../types/plans";
import { AI_GRADIENT, apiErr, gateReason } from "./aiUtils";
import DialogShell from "./DialogShell";
import type { AiGate, AiReview } from "../../../types/aiBuilder";

interface Props {
  open: boolean;
  review: AiReview;
  onClose: () => void;
  onUpgrade: (plan: PlanId) => void;
}

const FORMATS = [
  { id: "pdf" as const, title: "PDF", text: "Best for emailing and job portals.", icon: <PictureAsPdfRoundedIcon sx={{ fontSize: 34 }} />, color: "#dc2626" },
  { id: "docx" as const, title: "Word (.docx)", text: "Easy to edit further in Word or Google Docs.", icon: <DescriptionRoundedIcon sx={{ fontSize: 34 }} />, color: "#2563eb" },
];

const DownloadDialog = ({ open, review, onClose, onUpgrade }: Props) => {
  const [exportFile, { isLoading, originalArgs }] = useExportAiResumeMutation();

  const run = async (format: "pdf" | "docx", gate: AiGate) => {
    if (gate.code === "PLAN_REQUIRED") return onUpgrade(gate.requiredPlan ?? "pro");
    try {
      await exportFile(format).unwrap();
      toast.success(`${format.toUpperCase()} downloaded`);
    } catch (e) {
      const er = apiErr(e);
      if (er.code === "PLAN_REQUIRED") onUpgrade((er.requiredPlan as PlanId) ?? "pro");
      else toast.error(er.message);
    }
    return undefined;
  };

  return (
    <DialogShell open={open} onClose={onClose} title="Download your resume" subtitle="ATS-friendly, single-column layout">
      <Stack spacing={1.5}>
        {FORMATS.map((f) => {
          const gate = review.permissions.download[f.id];
          const hardLocked = !gate.allowed && gate.code !== "PLAN_REQUIRED";
          const busy = isLoading && originalArgs === f.id;
          return (
            <Stack
              key={f.id}
              direction="row"
              spacing={2}
              sx={{ p: 2, borderRadius: "18px", border: "1px solid rgba(226,232,240,.95)", alignItems: "center", opacity: hardLocked ? 0.6 : 1 }}
            >
              <Box sx={{ color: f.color }}>{f.icon}</Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontWeight: 800 }}>{f.title}</Typography>
                <Typography sx={{ fontSize: 13, color: "text.secondary" }}>{hardLocked ? gateReason(gate) : f.text}</Typography>
              </Box>
              <Button
                variant="contained"
                disabled={hardLocked || isLoading}
                onClick={() => run(f.id, gate)}
                startIcon={busy ? <CircularProgress size={16} color="inherit" /> : gate.code === "PLAN_REQUIRED" ? <LockRoundedIcon /> : undefined}
                sx={{ textTransform: "none", fontWeight: 800, borderRadius: "12px", background: AI_GRADIENT, flexShrink: 0 }}
              >
                {gate.code === "PLAN_REQUIRED" ? "Upgrade" : busy ? "Preparing…" : "Download"}
              </Button>
            </Stack>
          );
        })}
        <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
          Tip: the downloaded file uses a clean ATS layout. Your chosen template is used for your public link.
        </Typography>
      </Stack>
    </DialogShell>
  );
};

export default DownloadDialog;
