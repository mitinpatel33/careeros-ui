import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Alert, Box, Button, IconButton, Stack, Typography } from "@mui/material";
import { MotionConfig } from "framer-motion";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import { useNavigate } from "react-router-dom";
import { glass } from "../../payment/glass";
import type { PlanId } from "../../../types/plans";
import type { AiAction } from "../../../types/aiBuilder";
import { useAiBuilder } from "./useAiBuilder";
import { useResumeData } from "./useResumeData";
import ChatMessage, { TypingDots } from "./ChatMessage";
import AiOrb from "./AiOrb";
import { AI_FLOW, drift, flow, flowText, noMotion } from "./aiMotion";
import { useFillHeight } from "./useFillHeight";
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
  const logRef = useRef<HTMLDivElement>(null);
  const reviewRef = useRef<HTMLDivElement>(null);
  const { ref: pageRef, height } = useFillHeight();

  const building = !!turn && turn.stage !== "welcome";
  const resume = useResumeData(building && turn.stage !== "profession", `${turn?.stage}:${turn?.progress.step}`);

  // scroll only the chat (not the whole page); a new review card starts at its top
  useEffect(() => {
    const box = logRef.current;
    if (!box) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const card = reviewRef.current;
    box.scrollTo({
      top: card && !busy && !typing ? card.offsetTop - 12 : box.scrollHeight,
      behavior: reduce ? "auto" : "smooth",
    });
  }, [log.length, busy, typing, turn?.rev]);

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
      <Stack spacing={2} sx={{ alignItems: "center", justifyContent: "center", minHeight: 360 }} role="status" aria-label="Loading AI mode">
        <AiOrb size={64} thinking />
        <Typography sx={{ fontWeight: 700, ...flowText }}>Waking up Career-OS AI…</Typography>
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

  // right after "start", replies arrive while the server stage still says "welcome"
  const chatting = building || log.length > 0 && typing;
  const thinking = busy || typing;
  const showReview = building && turn.stage === "review" && !!review && !turn.confirm;

  return (
    <MotionConfig reducedMotion="user">
      <Box
        ref={pageRef}
        sx={{
          width: "100%",
          maxWidth: 1180,
          mx: "auto",
          boxSizing: "border-box",
          height: height ?? "70vh",
          display: "flex",
          flexDirection: "column",
          p: { xs: 0.5, sm: 1.5, md: 2 },
        }}
      >
        {/* header: same glass as the rest of the portal */}
        <Stack
          direction="row"
          sx={{
            position: "relative",
            overflow: "hidden", // keeps the progress line inside the rounded corners
            flexShrink: 0,
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
            mb: { xs: 1, md: 1.5 },
            px: { xs: 1.25, sm: 2 },
            py: { xs: 1, md: 1.25 },
            borderRadius: { xs: "16px", md: "20px" },
            background: "linear-gradient(100deg, rgba(224,231,255,.75) 0%, rgba(235,242,255,.45) 50%, rgba(207,250,254,.6) 100%)",
            backdropFilter: "blur(12px) saturate(160%)",
            WebkitBackdropFilter: "blur(12px) saturate(160%)",
            border: "1px solid rgba(147,197,253,.45)",
            boxShadow: "0 8px 24px -10px rgba(79,70,229,.22)",
          }}
        >
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", minWidth: 0, pl: 0.5 }}>
            <AiOrb size={38} thinking={thinking} />
            <Box sx={{ minWidth: 0 }}>
              <Typography component="h1" noWrap sx={{ fontWeight: 800, fontSize: { xs: 17, md: 20 }, fontFamily: glass.fontFamily, letterSpacing: "-0.01em", ...flowText }}>
                Career-OS AI
              </Typography>
              <Typography noWrap sx={{ fontSize: 12.5, color: glass.inkMuted }}>
                {thinking ? "Thinking…" : building ? `${turn.progress.label} · ${turn.progress.percent}%` : "Your resume assistant"}
              </Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={0.5} sx={{ flexShrink: 0, alignItems: "center" }}>
            {building && (
              <>
                <IconButton aria-label="Preview resume" color="primary" onClick={() => setOpen("preview")} sx={{ display: { xs: "inline-flex", sm: "none" } }}>
                  <VisibilityRoundedIcon />
                </IconButton>
                <Button
                  onClick={() => setOpen("preview")}
                  startIcon={<VisibilityRoundedIcon />}
                  sx={{ display: { xs: "none", sm: "inline-flex", lg: "none" }, textTransform: "none", fontWeight: 700 }}
                >
                  Preview
                </Button>
              </>
            )}
            <IconButton aria-label="Manual mode" color="primary" onClick={() => navigate("/candidate/profile")} sx={{ display: { xs: "inline-flex", sm: "none" } }}>
              <ArrowBackRoundedIcon />
            </IconButton>
            <Button onClick={() => navigate("/candidate/profile")} startIcon={<ArrowBackRoundedIcon />} sx={{ display: { xs: "none", sm: "inline-flex" }, textTransform: "none", fontWeight: 700 }}>
              Manual mode
            </Button>
          </Stack>

          {/* progress line along the bottom edge */}
          <Box sx={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 3, bgcolor: "rgba(99,102,241,.12)" }}>
            <Box
              sx={{
                height: "100%",
                width: `${building ? turn.progress.percent : 0}%`,
                background: AI_FLOW,
                backgroundSize: "300% 100%",
                animation: `${flow} ${thinking ? "1.5s" : "6s"} linear infinite`,
                transition: "width .6s ease",
                ...noMotion,
              }}
            />
          </Box>
        </Stack>

        <Stack direction="row" spacing={{ xs: 0, lg: 2 }} sx={{ flex: 1, minHeight: 0 }}>
          {/* chat column */}
          <Box
            sx={{
              position: "relative",
              isolation: "isolate",
              flex: 1,
              minWidth: 0,
              minHeight: 0,
              display: "flex",
              flexDirection: "column",
              borderRadius: { xs: "18px", md: "26px" },
              bgcolor: "rgba(235,242,255,.2)",
              backdropFilter: "blur(12px) saturate(160%)",
              border: "1px solid rgba(147,197,253,.35)",
              overflow: "hidden",
            }}
          >
            {/* soft moving color glow behind the chat */}
            {[
              { color: "#8b5cf6", top: -80, left: -60 },
              { color: "#06b6d4", bottom: -90, right: -60 },
            ].map(({ color, ...pos }) => (
              <Box
                key={color}
                aria-hidden
                sx={{
                  position: "absolute",
                  ...pos,
                  zIndex: -1,
                  width: 260,
                  height: 260,
                  borderRadius: "50%",
                  background: `radial-gradient(circle, ${color}, transparent 70%)`,
                  opacity: thinking ? 0.3 : 0.16,
                  transition: "opacity .6s ease",
                  animation: `${drift} 9s ease-in-out infinite`,
                  ...noMotion,
                }}
              />
            ))}

            {!chatting ? (
              <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column" }}>
                <WelcomeHero turn={turn} busy={thinking} onStart={(m) => void ai.start(m)} />
              </Box>
            ) : (
              <>
                <Box
                  ref={logRef}
                  role="log"
                  aria-live="polite"
                  aria-label="Conversation with Career-OS AI"
                  sx={{
                    position: "relative",
                    flex: 1,
                    minHeight: 0,
                    overflowY: "auto",
                    overscrollBehavior: "contain",
                    scrollbarWidth: "thin",
                    p: { xs: 1.25, sm: 2.25 },
                    display: "flex",
                    flexDirection: "column",
                    gap: 1.25,
                  }}
                >
                  {log.map((m, i) => (
                    <ChatMessage key={m.id} item={m} showAvatar={m.role === "ai" && log[i - 1]?.role !== "ai"} />
                  ))}
                  {thinking && <TypingDots />}
                  {failed && (
                    <Alert severity="error" sx={{ flexShrink: 0 }} action={<Button color="inherit" size="small" onClick={() => failed.retry()}>Retry</Button>}>
                      {failed.message}
                    </Alert>
                  )}
                  {/* review card scrolls with the chat, so it is never cut off */}
                  {showReview && (
                    <Box ref={reviewRef} sx={{ flexShrink: 0 }}>
                      <ReviewCard review={review} disabled={disabled} onOpen={(d) => setOpen(d)} onAction={onAction} />
                      <Button size="small" disabled={disabled} onClick={() => onAction({ id: "reset", label: "Start over" })} sx={{ mt: 0.75, textTransform: "none", fontWeight: 700 }}>
                        Start over
                      </Button>
                    </Box>
                  )}
                </Box>

                {building && !showReview && (
                  <Box
                    sx={{
                      flexShrink: 0,
                      maxHeight: "55%",
                      overflowY: "auto",
                      px: { xs: 1, sm: 2 },
                      pt: 0.25,
                      pb: { xs: "max(8px, env(safe-area-inset-bottom))", sm: 1.5 },
                    }}
                  >
                    <Composer key={`${turn.rev ?? 0}-${turn.stage}`} turn={turn} disabled={disabled} onSend={onSend} onAction={onAction} />
                  </Box>
                )}
              </>
            )}
          </Box>

          {/* large screens: live preview panel (smaller screens use the Preview button) */}
          {building && (
            <Box sx={{ display: { xs: "none", lg: "block" }, width: 320, flexShrink: 0, minHeight: 0, overflowY: "auto", scrollbarWidth: "thin" }}>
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
    </MotionConfig>
  );
};

export default AiBuilderPage;