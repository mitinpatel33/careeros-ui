import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Alert, Box, Button, CircularProgress, Stack, Typography } from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import { useNavigate } from "react-router-dom";
import { glass } from "../../payment/glass";
import type { PlanId } from "../../../types/plans";
import type { AiAction } from "../../../types/aiBuilder";
import { useAiBuilder } from "./useAiBuilder";
import { useResumeData } from "./useResumeData";
import ChatMessage, { AiOrb, TypingDots } from "./ChatMessage";
import Composer from "./Composer";
import Cockpit from "./Cockpit";
import ReviewCard, { type FinishDialog } from "./ReviewCard";
import WelcomeHero from "./WelcomeHero";
import DialogShell from "./DialogShell";
import { slugify } from "./aiUtils";

// heavy / rarely used: loaded only when opened
const TemplateDialog = lazy(() => import("./TemplateDialog"));
const PublishDialog = lazy(() => import("./PublishDialog"));
const DownloadDialog = lazy(() => import("./DownloadDialog"));
const UpgradeDialog = lazy(() => import("./UpgradeDialog"));

type Open = FinishDialog | "upgrade" | "preview" | null;

const AiBuilderPage = () => {
  const navigate = useNavigate();
  const ai = useAiBuilder();
  const { turn, log, loading, busy, typing, failed } = ai;
  const [open, setOpen] = useState<Open>(null);
  const [upgradePlan, setUpgradePlan] = useState<PlanId>("pro");
  const bottomRef = useRef<HTMLDivElement>(null);

  const building = !!turn && turn.stage !== "welcome";
  const resume = useResumeData(building && turn.stage !== "profession", `${turn?.stage}:${turn?.progress.step}`);

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    bottomRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "end" });
  }, [log.length, typing, turn?.rev]);

  const disabled = busy || typing;
  const review = turn?.review ?? null;
  const user = {
    name: `${turn?.user?.firstName ?? ""} ${turn?.user?.lastName ?? ""}`.trim() || "Candidate",
    email: turn?.user?.email ?? "",
  };

  const onSend = (text: string, label?: string) => void ai.send({ text }, label);
  const onAction = (a: AiAction) => {
    if (a.id === "jump") return void ai.send({ action: "jump", target: a.target }, a.label);
    return void ai.send({ action: a.id }, a.label);
  };
  const upgrade = (p: PlanId) => {
    setUpgradePlan(p);
    setOpen("upgrade");
  };
  const jumpFromDialog = (step: string) => {
    setOpen(null);
    void ai.send({ action: "jump", target: step }, "Fix this");
  };

  /* ------------------------------ states ------------------------------ */
  if (loading) {
    return (
      <Stack sx={{ alignItems: "center", justifyContent: "center", minHeight: 360 }} role="status" aria-label="Loading AI mode">
        <CircularProgress />
      </Stack>
    );
  }
  if (!turn) {
    return (
      <Alert
        severity="error"
        action={<Button color="inherit" onClick={() => failed?.retry()}>Retry</Button>}
        sx={{ m: 2 }}
      >
        {failed?.message ?? "Couldn't open AI mode."}
      </Alert>
    );
  }

  return (
    <Box sx={{ width: "100%", maxWidth: 1180, mx: "auto", p: { xs: 0.5, sm: 1.5, md: 2 } }}>
      {/* header */}
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 1.5, gap: 1 }}>
        <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", minWidth: 0 }}>
          <AiOrb size={38} />
          <Box sx={{ minWidth: 0 }}>
            <Typography component="h1" noWrap sx={{ fontWeight: 800, fontSize: { xs: 17, md: 20 }, color: "#0f172a", fontFamily: glass.fontFamily, letterSpacing: "-0.01em" }}>
              Career-OS AI
            </Typography>
            <Typography noWrap sx={{ fontSize: 12.5, color: glass.inkMuted }}>
              {building ? `${turn.progress.label} · ${turn.progress.percent}%` : "Your resume assistant"}
            </Typography>
          </Box>
        </Stack>
        <Stack direction="row" spacing={1}>
          {building && (
            <Button
              onClick={() => setOpen("preview")}
              startIcon={<VisibilityRoundedIcon />}
              sx={{ display: { xs: "inline-flex", md: "none" }, textTransform: "none", fontWeight: 700 }}
            >
              Preview
            </Button>
          )}
          <Button onClick={() => navigate("/candidate/profile")} startIcon={<ArrowBackRoundedIcon />} sx={{ textTransform: "none", fontWeight: 700 }}>
            Manual mode
          </Button>
        </Stack>
      </Stack>

      <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ alignItems: "flex-start" }}>
        {/* chat column */}
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            width: "100%",
            display: "flex",
            flexDirection: "column",
            height: building ? { xs: "calc(100dvh - 150px)", md: "calc(100dvh - 130px)" } : "auto",
            minHeight: building ? 420 : 0,
            borderRadius: { xs: "18px", md: "26px" },
            bgcolor: glass.containerBg,
            backdropFilter: glass.backdropFilter,
            border: glass.border,
            boxShadow: "0 20px 50px -20px rgba(79,70,229,.25)",
            overflow: "hidden",
          }}
        >
          {!building ? (
            <WelcomeHero turn={turn} busy={busy || typing} onStart={(m) => void ai.start(m)} />
          ) : (
            <>
              <Box
                role="log"
                aria-live="polite"
                aria-label="Conversation with Career-OS AI"
                sx={{ flex: 1, overflowY: "auto", p: { xs: 1.5, sm: 2.25 }, display: "flex", flexDirection: "column", gap: 1.1 }}
              >
                {log.map((m, i) => (
                  <ChatMessage key={m.id} item={m} showAvatar={m.role === "ai" && log[i - 1]?.role !== "ai"} />
                ))}
                {(typing || busy) && <TypingDots />}
                {failed && (
                  <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => failed.retry()}>Retry</Button>}>
                    {failed.message}
                  </Alert>
                )}
                <div ref={bottomRef} />
              </Box>

              <Box sx={{ p: { xs: 1.25, sm: 2 }, pt: 0.5, borderTop: "1px solid rgba(226,232,240,.8)", bgcolor: "rgba(255,255,255,.55)", maxHeight: "58%", overflowY: "auto" }}>
                {turn.stage === "review" && review && !turn.confirm ? (
                  <>
                    <ReviewCard review={review} disabled={disabled} onOpen={(d) => setOpen(d)} onAction={onAction} />
                    <Button size="small" disabled={disabled} onClick={() => onAction({ id: "reset", label: "Start over" })} sx={{ mt: 0.75, textTransform: "none", fontWeight: 700 }}>
                      Start over
                    </Button>
                  </>
                ) : (
                  <Composer key={`${turn.rev ?? 0}-${turn.stage}`} turn={turn} disabled={disabled} onSend={onSend} onAction={onAction} />
                )}
              </Box>
            </>
          )}
        </Box>

        {/* desktop cockpit */}
        {building && (
          <Box sx={{ display: { xs: "none", md: "block" }, width: 340, flexShrink: 0, position: "sticky", top: 12 }}>
            <Cockpit turn={turn} data={resume} />
          </Box>
        )}
      </Stack>

      {/* dialogs (lazy) */}
      <Suspense fallback={null}>
        {open === "template" && review && (
          <TemplateDialog
            open
            plan={review.permissions.plan}
            data={resume}
            template={review.template}
            onClose={() => setOpen(null)}
            onSaved={() => {
              setOpen(null);
              void ai.refreshReview();
            }}
            onUpgrade={upgrade}
          />
        )}
        {open === "publish" && review && (
          <PublishDialog
            open
            review={review}
            defaultSlug={slugify(user.name)}
            onClose={() => setOpen(null)}
            onUpgrade={upgrade}
            onJump={jumpFromDialog}
            onPublished={() => void ai.refreshReview()}
          />
        )}
        {open === "download" && review && <DownloadDialog open review={review} onClose={() => setOpen(null)} onUpgrade={upgrade} />}
        {open === "upgrade" && <UpgradeDialog open plan={upgradePlan} user={user} onClose={() => setOpen(null)} onPaid={() => void ai.refreshReview()} />}
      </Suspense>

      <DialogShell open={open === "preview"} onClose={() => setOpen(null)} title="Live preview" subtitle="Updates as you answer">
        <Cockpit turn={turn} data={resume} />
      </DialogShell>
    </Box>
  );
};

export default AiBuilderPage;
