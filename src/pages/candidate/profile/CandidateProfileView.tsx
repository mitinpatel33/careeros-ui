import {
  Box,
  Button,
  Card,
  Chip,
  Divider,
  Grid,
  Stack,
  Typography,
  Avatar,
  Alert,
} from "@mui/material";
import {
  Edit,
  Email,
  Phone,
  LocationOn,
  Work,
  School,
  Psychology,
  WorkspacePremium,
  FolderSpecial,
  Person,
  EmojiEvents,
} from "@mui/icons-material";
import { motion } from "framer-motion";
import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useProfession } from "../../Profession/UseProfession";
import { getProfession } from "../../Profession/ProfessionConfig";
import { useLazyGetProfileSectionsQuery } from "../../../services/candidateprofileApi";
import { normalizeResume } from "../../../components/templates/NewTemplate/resume";
import { toResumeData } from "../../../utils/toResumeData";
import Loader from "../../../components/common/Loader";

const MotionBox = motion(Box);
const MotionCard = motion(Card);

const sectionAnimation = {
  hidden: { opacity: 0, y: 35 },
  visible: { opacity: 1, y: 0 },
};

const InfoCard = ({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) => {
  return (
    <MotionCard
      variants={sectionAnimation}
      whileHover={{ y: -6, scale: 1.01 }}
      transition={{ duration: 0.3 }}
      sx={{
        p: 3,
        borderRadius: 5,
        height: "100%",
        boxShadow: "0 20px 45px rgba(15,23,42,0.08)",
        border: "1px solid rgba(226,232,240,0.9)",
      }}
    >
      <Stack direction="row" sx={{ alignItems: "center", mb: 2 }} spacing={1.5}>
        <Box
          sx={{
            width: 42,
            height: 42,
            borderRadius: "14px",
            display: "grid",
            placeItems: "center",
            background: "linear-gradient(135deg,#667eea,#764ba2)",
            color: "#fff",
          }}
        >
          {icon}
        </Box>

        <Typography sx={{ fontWeight: 800, fontSize: 18 }}>
          {title}
        </Typography>
      </Stack>

      <Divider sx={{ mb: 2 }} />

      {children}
    </MotionCard>
  );
};

const Empty = () => <Typography color="text.secondary">Not added yet.</Typography>;

export default function CandidateProfileView() {
  const navigate = useNavigate();
  const { profession } = useProfession();
  const professionTitle = getProfession(profession)?.title;

  const [fetchSections, { data, isError }] = useLazyGetProfileSectionsQuery();
  useEffect(() => {
    fetchSections();
  }, [fetchSections]);

  // same mapping the resume uses, so this page and the resume never disagree
  const candidate = useMemo(
    () => (data?.data ? normalizeResume(toResumeData(data.data)) : null),
    [data],
  );

  if (isError) {
    return (
      <Alert
        severity="error"
        sx={{ m: 3 }}
        action={<Button color="inherit" onClick={() => fetchSections()}>Retry</Button>}
      >
        Could not load your profile.
      </Alert>
    );
  }
  if (!candidate) return <Loader messages={["Loading your profile…"]} />;

  const contactOf = (kind: string) => candidate.contact.find((c) => c.kind === kind)?.label;
  const contactRows = [
    { value: contactOf("email"), icon: <Email fontSize="small" /> },
    { value: contactOf("phone"), icon: <Phone fontSize="small" /> },
    { value: contactOf("location"), icon: <LocationOn fontSize="small" /> },
  ].filter((row) => row.value);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        p: { xs: 2, sm: 3, md: 4 },
        background:
          "linear-gradient(135deg, #eef5ff 0%, #f7f3ff 45%, #ffffff 100%)",
      }}
    >
      <MotionBox
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        sx={{
          maxWidth: 1200,
          mx: "auto",
        }}
      >
        {/* Profile Hero */}
        <Box
          sx={{
            p: { xs: 3, md: 5 },
            borderRadius: 6,
            color: "#fff",
            background:
              "linear-gradient(135deg, #111827 0%, #1e293b 60%, #312e81 100%)",
            boxShadow: "0 25px 60px rgba(15,23,42,0.25)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              width: 220,
              height: 220,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.08)",
              right: -60,
              top: -60,
            }}
          />

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={3}
            sx={{
              alignItems: { xs: "center", sm: "flex-start" },
              justifyContent: "space-between",
              position: "relative",
            }}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              sx={{ alignItems: "center" }}
              spacing={3}
            >
              <motion.div
                initial={{ rotate: -10, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 120 }}
              >
                <Avatar
                  src={candidate.photo}
                  sx={{
                    width: 100,
                    height: 100,
                    fontSize: 36,
                    fontWeight: 800,
                    bgcolor: "rgba(255,255,255,0.18)",
                    border: "3px solid rgba(255,255,255,0.45)",
                  }}
                >
                  {candidate.initials}
                </Avatar>
              </motion.div>

              <Box sx={{ textAlign: { xs: "center", sm: "left" } }}>
                <Typography sx={{ fontSize: { xs: 28, md: 42 }, fontWeight: 900 }}>
                  {candidate.name}
                </Typography>

                <Typography sx={{ color: "rgba(255,255,255,0.75)", fontSize: 18 }}>
                  {candidate.role}
                </Typography>

                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ flexWrap: "wrap", mt: 2, justifyContent: { xs: "center", sm: "flex-start" } }}
                >
                  {professionTitle && <Chip label={professionTitle} color="primary" />}
                </Stack>
              </Box>
            </Stack>

            <Button
              startIcon={<Edit />}
              variant="contained"
              onClick={() => navigate("/candidate/profile")}
              sx={{
                borderRadius: 3,
                px: 3,
                py: 1.2,
                fontWeight: 800,
                bgcolor: "#fff",
                color: "#111827",
                "&:hover": {
                  bgcolor: "#f1f5f9",
                },
              }}
            >
              Edit Profile
            </Button>
          </Stack>
        </Box>

        {/* Details Sections */}
        <MotionBox
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: 0.12,
              },
            },
          }}
          initial="hidden"
          animate="visible"
          sx={{ mt: 4 }}
        >
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <InfoCard icon={<Person />} title="Personal Details">
                <Typography sx={{ fontWeight: 700 }}>Full Name</Typography>
                <Typography sx={{ mb: 2 }}>{candidate.name}</Typography>

                <Typography sx={{ fontWeight: 700 }}>Job Title</Typography>
                <Typography>{candidate.role || "Not added yet."}</Typography>
              </InfoCard>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <InfoCard icon={<Email />} title="Contact Details">
                <Stack spacing={1.5}>
                  {contactRows.map((row) => (
                    <Stack key={row.value} direction="row" spacing={1}>
                      {row.icon}
                      <Typography sx={{ overflowWrap: "anywhere" }}>{row.value}</Typography>
                    </Stack>
                  ))}
                  {!contactRows.length && <Empty />}
                </Stack>
              </InfoCard>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <InfoCard icon={<Psychology />} title="Professional Summary">
                {candidate.summary ? (
                  <Typography color="text.secondary" sx={{ lineHeight: 1.8 }}>
                    {candidate.summary}
                  </Typography>
                ) : (
                  <Empty />
                )}
              </InfoCard>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <InfoCard icon={<Psychology />} title="Skills">
                <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1 }}>
                  {candidate.skills.map((skill: any, index: any) => (
                    <Chip
                      key={index}
                      label={skill.name}
                      sx={{
                        fontWeight: 700,
                        borderRadius: 2,
                        bgcolor: "#eef2ff",
                        color: "#4338ca",
                      }}
                    />
                  ))}
                  {!candidate.skills.length && <Empty />}
                </Stack>
              </InfoCard>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <InfoCard icon={<School />} title="Education">
                <Stack spacing={1.5}>
                  {candidate.education.map((edu: any, index: any) => (
                    <Box key={index}>
                      <Typography sx={{ fontWeight: 800 }}>{edu.degree}</Typography>
                      <Typography sx={{ color: "text.secondary" }}>
                        {[edu.school, edu.period].filter(Boolean).join(" • ")}
                      </Typography>
                    </Box>
                  ))}
                  {!candidate.education.length && <Empty />}
                </Stack>
              </InfoCard>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <InfoCard icon={<Work />} title="Experience">
                <Stack spacing={1.5}>
                  {candidate.experience.map((exp: any, index: any) => (
                    <Box key={index}>
                      <Typography sx={{ fontWeight: 800 }}>{exp.role}</Typography>
                      <Typography sx={{ color: "text.secondary" }}>
                        {[exp.company, exp.period].filter(Boolean).join(" • ")}
                      </Typography>
                    </Box>
                  ))}
                  {!candidate.experience.length && <Empty />}
                </Stack>
              </InfoCard>
            </Grid>

            {/* not every profession has projects or achievements: show only when filled */}
            {candidate.projects.length > 0 && (
              <Grid size={{ xs: 12, md: 6 }}>
                <InfoCard icon={<FolderSpecial />} title="Projects">
                  <Stack spacing={1}>
                    {candidate.projects.map((project: any, index: any) => (
                      <Typography key={index}>🚀 {project.name}</Typography>
                    ))}
                  </Stack>
                </InfoCard>
              </Grid>
            )}

            {candidate.achievements.length > 0 && (
              <Grid size={{ xs: 12, md: 6 }}>
                <InfoCard icon={<EmojiEvents />} title="Achievements">
                  <Stack spacing={1}>
                    {candidate.achievements.map((item: any, index: any) => (
                      <Typography key={index}>{item.title}</Typography>
                    ))}
                  </Stack>
                </InfoCard>
              </Grid>
            )}

            <Grid size={{ xs: 12 }}>
              <InfoCard icon={<WorkspacePremium />} title="Certificates">
                <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1 }}>
                  {candidate.certs.map((cert: any, index: any) => (
                    <Chip
                      key={index}
                      label={cert.name}
                      variant="outlined"
                      sx={{ height: "auto", py: 0.5, "& .MuiChip-label": { whiteSpace: "normal" } }}
                    />
                  ))}
                  {!candidate.certs.length && <Empty />}
                </Stack>
              </InfoCard>
            </Grid>
          </Grid>
        </MotionBox>
      </MotionBox>
    </Box>
  );
}