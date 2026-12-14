import {
  Box,
  Grid,
  Stack,
  Typography,
  Button,
  Paper,
  LinearProgress,
  alpha,
} from "@mui/material";
import {
  useMemo,
  useState,
  useCallback,
  useRef,
  lazy,
  Suspense,
  type ComponentType,
} from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";

import ProfileStepCards, { type ProfileStepKey } from "./ProfileStepCards";
import AppSnackbar from "../../../components/common/AppSnackbar";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import {
  useGetCompletionQuery,
  useGetProfileCollectionQuery,
  useGetProfileQuery,
  useLazyGetProfileSectionsQuery,
  useSaveProfileCollectionMutation,
  useUpdateProfileMutation,
} from "../../../services/candidateprofileApi";
import { useProfileSaver } from "../../../hooks/useProfileSaver";
import type { ResumeData } from "../../../types/candidate/resume.types";
import ResumeUploadModal from "../resumeUpload/ResumeUploadModal";
import { ChoicePage } from "../ChoicePage";
import { useSubscription } from "../../../hooks/useSubscription";
import type { PlanId } from "../../../types/plans";
import { canUseTemplate } from "../../../components/templates/templateAccess";
import Loader from "../../../components/common/Loader";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import { toResumeData } from "../../../utils/toResumeData";
import type { StepMeta } from "../../Profession/ProfessionConfig";
import GenericFormStep from "./GenericFormStep";
import GenericListStep from "./GenericListStep";
import { useProfession } from "../../Profession/UseProfession";
import { AiModeSwitch, AiNudgeBanner } from "../ai/AiEntryPoints";

const themeStyles = {
  titleColor: "#1d4ed8",
  subtitleColor: "#3b82f6",
  iconColor: "#2563eb",
  activeGradient: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
  activeShadow: "0 8px 20px rgba(37, 99, 235, 0.35)",
  // medium-white mirror glass
  glassBg:
    "linear-gradient(135deg, rgba(255,255,255,0.62) 0%, rgba(255,255,255,0.38) 100%)",
  glassBorder: "1px solid rgba(255, 255, 255, 0.75)",
  glassFilter: "blur(18px) saturate(160%)",
  glassShadow:
    "0 8px 24px -6px rgba(37, 99, 235, 0.12), inset 0 1px 0 rgba(255,255,255,0.85)",
};

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, when: "beforeChildren" },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

const stepTransitionVariants: Variants = {
  initial: { opacity: 0, scale: 0.98, y: 8 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.25, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    scale: 0.98,
    y: -8,
    transition: { duration: 0.2, ease: "easeIn" },
  },
};

const PersonalDetails = lazy(() => import("./tabs/PersonalDetails"));
const SummaryDetails = lazy(() => import("./tabs/SummaryDetails"));
const ContactDetails = lazy(() => import("./tabs/ContactDetails"));
const SocialDetails = lazy(() => import("./tabs/SocialDetails"));
const SkillsDetails = lazy(() => import("./tabs/SkillsDetails"));
const EducationDetails = lazy(() => import("./tabs/EducationDetails"));
const ExperienceDetails = lazy(() => import("./tabs/ExperienceDetails"));
const ProjectsDetails = lazy(() => import("./tabs/ProjectsDetails"));
const CertificatesDetails = lazy(() => import("./tabs/CertificatesDetails"));
const AchievementsDetails = lazy(() => import("./tabs/AchievementsDetails"));
const LanguagesDetails = lazy(() => import("./tabs/LanguagesDetails"));
const TemplateSelectionStep = lazy(
  () => import("./tabs/TemplateSelectionStep"),
);
const PublishSettings = lazy(() => import("./tabs/PublishSettings"));
const ResumeEditorPage = lazy(
  () => import("../../../components/templates/NewTemplate/ResumeEditorPage"),
);
const PricingStep = lazy(() => import("../../../pages/payment/PricingStep"));

// built-in steps keep their own tab components; profession steps use the generic ones
const FORM_STEP_COMPONENTS: Record<string, ComponentType<any>> = {
  personal: PersonalDetails,
  summary: SummaryDetails,
  contact: ContactDetails,
  social: SocialDetails,
  settings: PublishSettings,
};

const LIST_STEP_COMPONENTS: Record<string, ComponentType<any>> = {
  skills: SkillsDetails,
  educations: EducationDetails,
  experiences: ExperienceDetails,
  projects: ProjectsDetails,
  certificates: CertificatesDetails,
  achievements: AchievementsDetails,
  languages: LanguagesDetails,
};

// same glass surface as the form cards, so loading -> form doesn't change the background
const TabLoader = () => (
  <Box
    sx={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      width: "100%",
      minHeight: { xs: 360, sm: 520 },
      background: themeStyles.glassBg,
      backdropFilter: themeStyles.glassFilter,
      WebkitBackdropFilter: themeStyles.glassFilter,
      border: themeStyles.glassBorder,
      boxShadow: themeStyles.glassShadow,
      borderRadius: { xs: "14px", md: "18px" },
    }}
  >
    <Loader
      messages={[
        "Loading your profile…",
        "Reviewing your details…",
        "Almost there…",
      ]}
      minHeight={{ xs: 240, sm: 320 }}
    />
  </Box>
);

// shown inside the content panel, so the header and sidebar stay usable
const LoadError = ({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) => (
  <Box
    sx={{
      p: { xs: 3, md: 5 },
      textAlign: "center",
      background: themeStyles.glassBg,
      backdropFilter: themeStyles.glassFilter,
      WebkitBackdropFilter: themeStyles.glassFilter,
      border: themeStyles.glassBorder,
      borderRadius: "24px",
      maxWidth: 480,
      mx: "auto",
      mt: 6,
    }}
  >
    <Typography color="error" sx={{ fontWeight: 700 }}>
      {message}
    </Typography>
    <Button
      onClick={onRetry}
      variant="contained"
      sx={{
        mt: 2,
        background: themeStyles.activeGradient,
        borderRadius: "12px",
      }}
    >
      Retry
    </Button>
  </Box>
);

const EMPTY_LIST: unknown[] = []; // stable reference: lists don't reset on every render
const DEFAULT_TEMPLATE = "crimson-header"; // same as DEFAULT_TEMPLATE_ID in the registry

const ProfilePage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { profession, steps, isLoading: isProfessionLoading } = useProfession();

  const [activeStep, setActiveStep] = useState<ProfileStepKey>(
    location.state?.step ?? "personal",
  );

  // Default to true after login/signup so choice screen opens first
  const [isHubView, setIsHubView] = useState(!location.state?.openSteps);

  const [snackbar, setSnackbar] = useState<{
    message: string;
    severity: "success" | "error";
  } | null>(null);

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [pickedTemplate, setPickedTemplate] = useState<string | null>(null);
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const savingRef = useRef(false); // blocks double submits before React re-renders

  const candidate = useMemo(() => {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : { fullName: "" };
  }, []);

  // a step the user has since un-ticked falls back to the first one
  const activeIndex = Math.max(
    0,
    steps.findIndex((s: any) => s.key === activeStep),
  );
  // `steps` can be empty while the profession is loading, so don't assume a step exists
  const currentStep = steps[activeIndex];
  const stepKey = currentStep?.key ?? "personal";
  const isFormStep = currentStep?.type === "form";
  const isListStep = currentStep?.type === "list";
  const isGalleryStep = currentStep?.type === "gallery";
  const skipStepQuery = isHubView || isProfessionLoading;

  const { data: completionData } = useGetCompletionQuery();
  const completionPercentage = Math.min(
    100,
    Math.max(0, Number(completionData?.data?.completionPercentage ?? 0)),
  );

  // `currentData` (not `data`): never show the previous step's records while loading
  const {
    currentData: formData,
    isError: isFormError,
    error: formError,
    refetch: refetchForm,
  } = useGetProfileQuery(stepKey, { skip: !isFormStep || skipStepQuery });

  const {
    currentData: listData,
    isError: isListError,
    error: listError,
    refetch: refetchList,
  } = useGetProfileCollectionQuery(stepKey, {
    skip: !isListStep || skipStepQuery,
  });

  // the saved template follows the user across devices; localStorage is only a fallback
  const { data: settingsData, isLoading: isSettingsLoading } =
    useGetProfileQuery("settings");
  const selectedTemplate =
    pickedTemplate ??
    settingsData?.data?.templateId ??
    localStorage.getItem("selected_resume_template") ??
    DEFAULT_TEMPLATE;

  const [updateSection] = useUpdateProfileMutation();
  const [saveList] = useSaveProfileCollectionMutation();

  const { data: personalData } = useGetProfileQuery("personal");

  const isSummaryStep = stepKey === "summary" && !isHubView;
  const { data: skillsData } = useGetProfileCollectionQuery("skills", {
    skip: !isSummaryStep,
  });
  const { data: experiencesData } = useGetProfileCollectionQuery(
    "experiences",
    {
      skip: !isSummaryStep,
    },
  );

  const aiContext = useMemo(() => {
    const unwrap = (d: any) => (Array.isArray(d) ? d : d?.data || []);
    return {
      jobTitle: personalData?.data?.jobTitle?.trim() || "",
      skills: unwrap(skillsData),
      experience: unwrap(experiencesData),
    };
  }, [personalData, skillsData, experiencesData]);

  const [
    fetchSections,
    {
      data: sectionsData,
      isFetching: isSectionsFetching,
      isError: isSectionsError,
    },
  ] = useLazyGetProfileSectionsQuery();

  const resumeData = useMemo(
    () =>
      sectionsData?.data
        ? (toResumeData(sectionsData.data) as unknown as ResumeData)
        : undefined,
    [sectionsData],
  );

  const { saveStep } = useProfileSaver({
    onSuccess: (_, title) => {
      setSnackbar({
        message: `${title} saved successfully ✨`,
        severity: "success",
      });
    },
    onError: (_, title) => {
      setSnackbar({ message: `Failed to save ${title}`, severity: "error" });
    },
    onNavigateNext: () => {
      const next = steps[activeIndex + 1];
      if (next) setActiveStep(next.key);
    },
  });

  const { plan } = useSubscription();
  const [pricingFor, setPricingFor] = useState<PlanId | null>(null);

  const goNext = useCallback(() => {
    const next = steps[activeIndex + 1];
    if (next) setActiveStep(next.key);
  }, [steps, activeIndex]);

  const goBack = useCallback(() => {
    const prev = steps[activeIndex - 1];
    if (prev) setActiveStep(prev.key);
  }, [steps, activeIndex]);

  // one place that tracks "saving" for every step
  const runSave = async (task: () => unknown) => {
    if (savingRef.current) return;
    savingRef.current = true;
    setIsSaving(true);
    try {
      await task();
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  // profession-specific steps share one save path
  const saveExtraStep = async (meta: StepMeta, data: unknown) => {
    try {
      if (meta.type === "list")
        await saveList({ section: meta.key, data }).unwrap();
      else await updateSection({ section: meta.key, data }).unwrap();
      setSnackbar({
        message: `${meta.title} saved successfully ✨`,
        severity: "success",
      });
      goNext();
    } catch (error: any) {
      setSnackbar({
        message: error?.data?.message || `Failed to save ${meta.title}`,
        severity: "error",
      });
    }
  };

  const handleTemplateSubmit = useCallback(
    async (values: { selectedTemplate: string }) => {
      const templateId = values.selectedTemplate;
      try {
        // save first: the server rejects templates above the user's plan
        await updateSection({
          section: "settings",
          data: { templateId },
        }).unwrap();
      } catch (error: any) {
        if (error?.data?.code === "PLAN_REQUIRED") {
          setPricingFor(error.data.data.requiredPlan);
        } else {
          setSnackbar({
            message: "Could not save the template",
            severity: "error",
          });
        }
        return;
      }
      setPickedTemplate(templateId);
      localStorage.setItem("selected_resume_template", templateId);
      setIsPreviewMode(true);
      fetchSections();
    },
    [fetchSections, updateSection],
  );

  const handleUploadSuccess = useCallback(() => {
    setIsHubView(false); // Transitions user straight to populated profile page steps
    setSnackbar({
      message: "Resume imported and profile filled automatically ✨",
      severity: "success",
    });
  }, []);

  // "no data and no error yet" also covers the first render, before the request starts
  const isStepLoading =
    (isFormStep && formData === undefined && !isFormError) ||
    (isListStep && listData === undefined && !isListError) ||
    (isGalleryStep && isSettingsLoading && !pickedTemplate);

  // a failed background refetch must not replace a form that already has data
  const isStepError =
    (isFormStep && isFormError && formData === undefined) ||
    (isListStep && isListError && listData === undefined);

  const stepError: any = isFormStep ? formError : listError;

  const renderActiveStep = () => {
    if (pricingFor) {
      return (
        <PricingStep
          user={{
            name:
              candidate.fullName ||
              [candidate.firstName, candidate.lastName]
                .filter(Boolean)
                .join(" "),
            email: candidate.email || "",
            phone: candidate.mobile || candidate.phone || "",
          }}
          highlight={pricingFor}
          onBack={() => setPricingFor(null)}
          onDone={() => setPricingFor(null)}
        />
      );
    }

    if (!currentStep || isStepLoading) return <TabLoader />;

    if (isStepError) {
      return (
        <LoadError
          message={stepError?.data?.message || "Failed to load data"}
          onRetry={() => (isFormStep ? refetchForm() : refetchList())}
        />
      );
    }

    if (isGalleryStep) {
      // an expired plan must not keep previewing a paid template
      if (isPreviewMode && canUseTemplate(plan, selectedTemplate)) {
        if (isSectionsFetching) return <TabLoader />;
        return (
          <Box>
            <Button
              variant="outlined"
              onClick={() => setIsPreviewMode(false)}
              sx={{
                mb: 2,
                textTransform: "none",
                fontWeight: 600,
                color: themeStyles.titleColor,
                borderColor: "rgba(147, 197, 253, 0.6)",
                bgcolor: "rgba(255, 255, 255, 0.45)",
                backdropFilter: themeStyles.glassFilter,
                borderRadius: "12px",
              }}
            >
              ← Change Selected Template
            </Button>
            {isSectionsError ? (
              <LoadError
                message="Could not load your resume preview"
                onRetry={() => fetchSections()}
              />
            ) : !resumeData ? (
              <TabLoader />
            ) : (
              <ResumeEditorPage
                initialTemplateId={selectedTemplate}
                data={resumeData}
              />
            )}
            <Stack direction="row" sx={{ justifyContent: "flex-end", mt: 3 }}>
              <Button
                variant="contained"
                onClick={goNext}
                sx={{
                  background: themeStyles.activeGradient,
                  boxShadow: themeStyles.activeShadow,
                  borderRadius: "12px",
                  fontWeight: 700,
                  px: 3,
                  py: 1,
                }}
              >
                Next Step →
              </Button>
            </Stack>
          </Box>
        );
      }
      return (
        <TemplateSelectionStep
          userPlan={plan}
          onUpgrade={(tier) => setPricingFor(tier)}
          isFirst={activeIndex === 0}
          isLast={activeIndex === steps.length - 1}
          onBack={goBack}
          loading={false}
          selectedTemplate={selectedTemplate}
          onSubmit={handleTemplateSubmit}
        />
      );
    }

    const common = {
      key: stepKey, // remount per step so form state never leaks between steps
      isFirst: activeIndex === 0,
      isLast: activeIndex === steps.length - 1,
      onBack: goBack,
    };
    const items = Array.isArray(listData)
      ? listData
      : ((listData as any)?.data ?? EMPTY_LIST);

    if (isFormStep) {
      const FormComponent = FORM_STEP_COMPONENTS[stepKey];
      if (FormComponent) {
        return (
          <FormComponent
            {...common}
            loading={isSaving}
            defaultValues={formData?.data}
            onSubmit={(values: unknown) =>
              runSave(() => saveStep(stepKey, values))
            }
            {...(stepKey === "summary" ? { aiContext } : {})}
          />
        );
      }
      return (
        <GenericFormStep
          {...common}
          step={currentStep}
          defaultValues={formData?.data}
          onSubmit={(values: any) =>
            runSave(() => saveExtraStep(currentStep, values))
          }
        />
      );
    }

    const ListComponent = LIST_STEP_COMPONENTS[stepKey];
    if (ListComponent) {
      return (
        <ListComponent
          {...common}
          items={items}
          loading={isSaving}
          onSave={(values: unknown) => runSave(() => saveStep(stepKey, values))}
        />
      );
    }
    return (
      <GenericListStep
        {...common}
        step={currentStep}
        items={items}
        onSave={(values: any) =>
          runSave(() => saveExtraStep(currentStep, values))
        }
      />
    );
  };

  return (
    <Box sx={{ width: "100%", minHeight: "100%", overflowX: "hidden" }}>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* AI Nudge Banner */}
        <motion.div variants={itemVariants}>
          <Box sx={{ mb: { xs: 1, sm: 1.25, md: 1.5 } }}>
            <AiNudgeBanner completion={completionPercentage} />
          </Box>
        </motion.div>

        {/* Page Top Header */}
        {!isHubView && (
          <motion.div variants={itemVariants}>
            <Paper
              elevation={0}
              sx={{
                px: { xs: 1.5, sm: 2, md: 2.5 },
                py: { xs: 1, sm: 1.25, md: 1.5 },
                mb: { xs: 1, sm: 1.25, md: 1.5 },
                borderRadius: { xs: "14px", md: "18px" },
                background: themeStyles.glassBg,
                backdropFilter: themeStyles.glassFilter,
                WebkitBackdropFilter: themeStyles.glassFilter,
                border: themeStyles.glassBorder,
                boxShadow: themeStyles.glassShadow,
              }}
            >
              <Stack
                direction="row"
                sx={{
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <Stack spacing={0} sx={{ minWidth: 0 }}>
                  <Typography
                    component="h1"
                    noWrap
                    sx={{
                      fontSize: { xs: 20, sm: 21, md: 24 },
                      lineHeight: 1.2,
                      fontWeight: 800,
                      color: themeStyles.titleColor,
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                    }}
                  >
                    Profile Setup
                  </Typography>
                  <Typography
                    sx={{
                      color: themeStyles.subtitleColor,
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      fontWeight: 600,
                      fontSize: { xs: 11, sm: 13 },
                      lineHeight: 1.35,
                      display: { xs: "none", sm: "block" }, // hidden on phones to save height
                    }}
                  >
                    Save profile sections or manage your resume and profile
                    configuration.
                  </Typography>
                </Stack>

                <Stack
                  direction="row"
                  sx={{ gap: 1, flexShrink: 0, alignItems: "center" }}
                >
                  <AiModeSwitch />
                  {profession && (
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() =>
                        navigate("/candidate/profession/steps", {
                          state: { change: true },
                        })
                      }
                      startIcon={<TuneRoundedIcon />}
                      sx={{
                        flexShrink: 0,
                        whiteSpace: "nowrap",
                        borderRadius: "12px",
                        textTransform: "none",
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                        fontWeight: 700,
                        px: { xs: 1.25, sm: 2 },
                        py: { xs: 0.4, sm: 0.6 },
                        fontSize: { xs: 12.5, sm: 13.5 },
                        color: themeStyles.titleColor,
                        borderColor: "rgba(59, 130, 246, 0.4)",
                        "&:hover": {
                          background: alpha(themeStyles.titleColor, 0.08),
                          borderColor: themeStyles.titleColor,
                        },
                      }}
                    >
                      Sections
                    </Button>
                  )}
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => setIsHubView(true)}
                    startIcon={<ArrowBackRoundedIcon />}
                    sx={{
                      flexShrink: 0,
                      whiteSpace: "nowrap",
                      borderRadius: "12px",
                      textTransform: "none",
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      fontWeight: 700,
                      px: { xs: 1.25, sm: 2 },
                      py: { xs: 0.4, sm: 0.6 },
                      fontSize: { xs: 12.5, sm: 13.5 },
                      color: themeStyles.titleColor,
                      borderColor: "rgba(59, 130, 246, 0.4)",
                      "&:hover": {
                        background: alpha(themeStyles.titleColor, 0.08),
                        borderColor: themeStyles.titleColor,
                      },
                    }}
                  >
                    Hub
                  </Button>
                </Stack>
              </Stack>
            </Paper>
          </motion.div>
        )}

        {/* Dynamic View: Choice Hub or Profile Step Workflow */}
        {isProfessionLoading ? (
          <TabLoader />
        ) : isHubView ? (
          <ChoicePage
            onCreateResume={() => {
              setIsHubView(false);
              setActiveStep("personal");
            }}
            onImportResume={() => setIsUploadModalOpen(true)}
          />
        ) : (
          // Sidebar is a vertical rail only from lg up; below that it becomes a compact
          // header + swipeable step strip on top of the form (phones & tablets).
          <Grid container spacing={{ xs: 1.5, sm: 2, lg: 3 }}>
            <Grid size={{ xs: 12, lg: 3.5 }} sx={{ minWidth: 0 }}>
              <motion.div variants={itemVariants}>
                <ProfileStepCards
                  steps={steps}
                  activeStep={stepKey}
                  completion={completionPercentage}
                  fullName={candidate.fullName}
                  jobTitle={personalData?.data?.jobTitle}
                  photoURL={
                    personalData?.data?.photoUrl ||
                    personalData?.data?.photoURL ||
                    ""
                  }
                  onStepChange={(step) => {
                    setPricingFor(null);
                    setIsPreviewMode(false);
                    setActiveStep(step);
                  }}
                  completedSteps={completionData?.data?.completedSteps ?? []}
                />
              </motion.div>
            </Grid>

            <Grid size={{ xs: 12, lg: 8.5 }} sx={{ minWidth: 0 }}>
              {/* fixed height so the form doesn't jump when the bar appears */}
              <Box sx={{ height: 4, mb: 0.5 }}>
                {isSaving && (
                  <LinearProgress
                    aria-label="Saving"
                    sx={{ borderRadius: 2 }}
                  />
                )}
              </Box>
              <AnimatePresence mode="wait">
                <motion.div
                  key={
                    stepKey +
                    (pricingFor
                      ? "-pricing"
                      : isPreviewMode
                        ? "-preview"
                        : "-step")
                  }
                  variants={stepTransitionVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  style={{ width: "100%" } as React.CSSProperties}
                >
                  {/* the form stays mounted while saving, so typed values are kept */}
                  <Box
                    aria-busy={isSaving}
                    sx={{
                      pointerEvents: isSaving ? "none" : "auto",
                      opacity: isSaving ? 0.7 : 1,
                      transition: "opacity 0.2s",
                    }}
                  >
                    <Suspense fallback={<TabLoader />}>
                      {renderActiveStep()}
                    </Suspense>
                  </Box>
                </motion.div>
              </AnimatePresence>
            </Grid>
          </Grid>
        )}
      </motion.div>

      {/* Resume Upload Modal */}
      <ResumeUploadModal
        open={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onSuccess={handleUploadSuccess}
      />

      <AppSnackbar
        successMessage={
          snackbar?.severity === "success" ? snackbar.message : ""
        }
        errorMessage={snackbar?.severity === "error" ? snackbar.message : ""}
        onCloseSuccess={() => setSnackbar(null)}
        onCloseError={() => setSnackbar(null)}
      />
    </Box>
  );
};

export default ProfilePage;
