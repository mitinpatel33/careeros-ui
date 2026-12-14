import { Box, LinearProgress, Stack, Typography } from "@mui/material";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import { getTemplateById, DEFAULT_TEMPLATE_ID } from "../../../components/templates/NewTemplate/registry";
import { glass } from "../../payment/glass";
import ResumeThumb from "./ResumeThumb";
import { ScoreRing } from "./ReviewCard";
import type { AiTurn } from "../../../types/aiBuilder";

interface Props { turn: AiTurn; data: unknown }

/** Side panel: live progress + a live preview of the resume that updates as sections are saved. */
const Cockpit = ({ turn, data }: Props) => {
  const { progress, review } = turn;
  const tpl = getTemplateById(review?.template.effective ?? DEFAULT_TEMPLATE_ID) ?? getTemplateById(DEFAULT_TEMPLATE_ID);

  return (
    <Stack spacing={2}>
      <Box sx={{ p: 2, borderRadius: "20px", bgcolor: "rgba(255,255,255,.85)", border: glass.border, backdropFilter: glass.backdropFilter }}>
        {review ? (
          <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
            <ScoreRing score={review.analysis.score} size={76} />
            <Box>
              <Typography sx={{ fontWeight: 800, color: "#0f172a" }}>{review.analysis.label}</Typography>
              <Typography sx={{ fontSize: 12.5, color: glass.inkMuted }}>Resume strength</Typography>
            </Box>
          </Stack>
        ) : (
          <>
            <Stack direction="row" sx={{ justifyContent: "space-between", mb: 0.75 }}>
              <Typography sx={{ fontWeight: 800, fontSize: 14, color: "#0f172a" }}>{progress.label}</Typography>
              <Typography sx={{ fontWeight: 800, fontSize: 14, color: "#4f46e5" }}>{progress.percent}%</Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={progress.percent}
              aria-label="Resume building progress"
              sx={{ height: 8, borderRadius: 4, bgcolor: "#e0e7ff", "& .MuiLinearProgress-bar": { borderRadius: 4, background: "linear-gradient(90deg,#6366f1,#06b6d4)" } }}
            />
            {progress.total > 0 && (
              <Typography sx={{ fontSize: 12, color: glass.inkMuted, mt: 0.75 }}>
                Section {Math.min(progress.index, progress.total)} of {progress.total}
              </Typography>
            )}
          </>
        )}
      </Box>

      <Box sx={{ p: 1.5, borderRadius: "20px", bgcolor: "rgba(255,255,255,.85)", border: glass.border }}>
        <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", mb: 1, color: "#4f46e5" }}>
          <AutoAwesomeRoundedIcon sx={{ fontSize: 16 }} />
          <Typography sx={{ fontSize: 11.5, fontWeight: 800, letterSpacing: 1, textTransform: "uppercase" }}>Live preview</Typography>
        </Stack>
        {tpl && <ResumeThumb Component={tpl.Component} data={data} priority />}
        {!data && (
          <Typography sx={{ fontSize: 12.5, color: glass.inkMuted, mt: 1, textAlign: "center" }}>
            Your resume appears here as you answer.
          </Typography>
        )}
      </Box>
    </Stack>
  );
};

export default Cockpit;
