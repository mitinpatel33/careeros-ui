import type { SvgIconComponent } from "@mui/icons-material";
// profession icons
import MedicalServicesRoundedIcon from "@mui/icons-material/MedicalServicesRounded";
import EngineeringRoundedIcon from "@mui/icons-material/EngineeringRounded";
import GavelRoundedIcon from "@mui/icons-material/GavelRounded";
import AccountBalanceRoundedIcon from "@mui/icons-material/AccountBalanceRounded";
import CalculateRoundedIcon from "@mui/icons-material/CalculateRounded";
import TerminalRoundedIcon from "@mui/icons-material/TerminalRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import BusinessCenterRoundedIcon from "@mui/icons-material/BusinessCenterRounded";
// built-in step icons
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import NotesRoundedIcon from "@mui/icons-material/NotesRounded";
import ContactMailRoundedIcon from "@mui/icons-material/ContactMailRounded";
import PublicRoundedIcon from "@mui/icons-material/PublicRounded";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import WorkRoundedIcon from "@mui/icons-material/WorkRounded";
import RocketLaunchRoundedIcon from "@mui/icons-material/RocketLaunchRounded";
import WorkspacePremiumRoundedIcon from "@mui/icons-material/WorkspacePremiumRounded";
import EmojiEventsRoundedIcon from "@mui/icons-material/EmojiEventsRounded";
import TranslateRoundedIcon from "@mui/icons-material/TranslateRounded";
import PaletteRoundedIcon from "@mui/icons-material/PaletteRounded";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
// profession-specific step icons
import BadgeRoundedIcon from "@mui/icons-material/BadgeRounded";
import PsychologyRoundedIcon from "@mui/icons-material/PsychologyRounded";
import LocalHospitalRoundedIcon from "@mui/icons-material/LocalHospitalRounded";
import ScienceRoundedIcon from "@mui/icons-material/ScienceRounded";
import BalanceRoundedIcon from "@mui/icons-material/BalanceRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import DomainRoundedIcon from "@mui/icons-material/DomainRounded";
import AssignmentRoundedIcon from "@mui/icons-material/AssignmentRounded";
import CastForEducationRoundedIcon from "@mui/icons-material/CastForEducationRounded";

/* ------------------------------------------------------------------ types */
/** Step keys are data-driven (built-in + profession-specific), so they are plain strings. */
export type StepKey = string;
export type ProfessionId =
  | "doctor"
  | "engineering"
  | "law"
  | "ca"
  | "cma"
  | "it"
  | "teacher"
  | "business";

export type FieldType = "text" | "textarea" | "number" | "date" | "select" | "checkbox";
export type StepKind = "form" | "list" | "gallery";

export interface FieldDef {
  name: string; // must match the backend field name (profileSteps.config.js)
  label: string;
  type: FieldType;
  required?: boolean;
  options?: readonly string[];
  /** half width on >= sm screens */
  half?: boolean;
}

export interface StepMeta {
  key: StepKey;
  title: string;
  subtitle: string;
  icon: SvgIconComponent;
  type: StepKind;
  /** Present only for profession-specific steps rendered by the generic form/list. */
  fields?: FieldDef[];
}

/** Kept for backwards compatibility with older imports. */
export type ProfessionStep = Pick<StepMeta, "key" | "title" | "type">;

export interface ProfessionDef {
  id: ProfessionId;
  title: string;
  description: string;
  icon: SvgIconComponent;
  accent: string;
  gradient: string;
  /** Steps the user can switch on/off for this profession (checkbox list). */
  optionalSteps: StepKey[];
  /** Pre-checked optional steps. */
  defaultSteps: StepKey[];
  /** Same as `optionalSteps`, as metadata (used by the profession cards). */
  extraSteps: ProfessionStep[];
}

export const PROFESSION_STORAGE_KEY = "candidate_profession";

/* ------------------------------------------------------- field shorthands */
const text = (name: string, label: string, o: Partial<FieldDef> = {}): FieldDef => ({
  name, label, type: "text", half: true, ...o,
});
const area = (name: string, label: string): FieldDef => ({ name, label, type: "textarea" });
const date = (name: string, label: string): FieldDef => ({ name, label, type: "date", half: true });
const num = (name: string, label: string): FieldDef => ({ name, label, type: "number", half: true });
const pick = (name: string, label: string, options: readonly string[]): FieldDef => ({
  name, label, type: "select", options, half: true,
});
const check = (name: string, label: string): FieldDef => ({ name, label, type: "checkbox" });

const LEVELS = ["Basic", "Intermediate", "Advanced", "Expert"] as const;
const CA_STATUS = ["Student", "Associate (ACA)", "Fellow (FCA)"] as const;
const CMA_STATUS = ["Student", "Associate (ACMA)", "Fellow (FCMA)"] as const;

/* ------------------------------------------------------------ step catalog */
const step = (
  key: StepKey, title: string, subtitle: string, icon: SvgIconComponent,
  type: StepKind, fields?: FieldDef[],
): StepMeta => ({ key, title, subtitle, icon, type, fields });

const CATALOG_LIST: StepMeta[] = [
  // built-in (rendered by the existing tab components)
  step("personal", "Personal", "Basic info", PersonRoundedIcon, "form"),
  step("summary", "Summary", "Professional intro", NotesRoundedIcon, "form"),
  step("contact", "Contact", "Email & address", ContactMailRoundedIcon, "form"),
  step("social", "Social", "Online profiles", PublicRoundedIcon, "form"),
  step("skills", "Skills", "Technical skills", BoltRoundedIcon, "list"),
  step("educations", "Education", "Academic details", SchoolRoundedIcon, "list"),
  step("experiences", "Experience", "Work history", WorkRoundedIcon, "list"),
  step("projects", "Projects", "Portfolio & client work", RocketLaunchRoundedIcon, "list"),
  step("certificates", "Certificates", "Courses & licences", WorkspacePremiumRoundedIcon, "list"),
  step("achievements", "Achievements", "Awards & honours", EmojiEventsRoundedIcon, "list"),
  step("languages", "Languages", "Spoken languages", TranslateRoundedIcon, "list"),
  step("template", "Template", "Pick a resume design", PaletteRoundedIcon, "gallery"),
  step("settings", "Settings", "Publish & visibility", TuneRoundedIcon, "form"),

  // profession-specific (rendered by GenericFormStep / GenericListStep)
  step("medicalRegistration", "Registration & License", "Council & licence", BadgeRoundedIcon, "form", [
    text("registrationCouncil", "Medical council"),
    text("registrationNumber", "Registration number"),
    num("registrationYear", "Registration year"),
    date("licenseValidTill", "Licence valid till"),
  ]),
  step("specializations", "Specializations", "Areas of expertise", PsychologyRoundedIcon, "list", [
    text("specializationName", "Specialization", { required: true }),
    pick("level", "Level", LEVELS),
    num("yearsOfExperience", "Years of experience"),
    area("description", "Description"),
  ]),
  step("clinicalExperience", "Clinical Training", "Hospitals & rotations", LocalHospitalRoundedIcon, "list", [
    text("hospitalName", "Hospital / clinic", { required: true }),
    text("department", "Department"),
    text("role", "Role"),
    date("startDate", "Start date"),
    date("endDate", "End date"),
    area("description", "Description"),
  ]),
  step("research", "Research & Publications", "Papers & journals", ScienceRoundedIcon, "list", [
    text("title", "Title", { required: true, half: false }),
    text("publisher", "Journal / publisher"),
    date("publicationDate", "Publication date"),
    text("url", "Link", { half: false }),
    area("description", "Description"),
  ]),
  step("barCouncil", "Bar Council Details", "Enrolment details", BalanceRoundedIcon, "form", [
    text("barCouncilName", "Bar council"),
    text("enrollmentNumber", "Enrolment number"),
    num("enrollmentYear", "Enrolment year"),
    text("courtOfPractice", "Court of practice"),
  ]),
  step("practiceAreas", "Practice Areas", "Fields of law", GavelRoundedIcon, "list", [
    text("areaName", "Practice area", { required: true }),
    num("yearsOfExperience", "Years of experience"),
    area("description", "Description"),
  ]),
  step("moots", "Moot Courts & Internships", "Competitions & chambers", GroupsRoundedIcon, "list", [
    text("eventName", "Event / chamber", { required: true }),
    text("role", "Role"),
    text("organization", "Organisation"),
    date("eventDate", "Date"),
    area("description", "Description"),
  ]),
  step("legalPublications", "Publications", "Articles & papers", MenuBookRoundedIcon, "list", [
    text("title", "Title", { required: true, half: false }),
    text("publisher", "Publisher"),
    date("publicationDate", "Publication date"),
    text("url", "Link", { half: false }),
  ]),
  step("caMembership", "ICAI Membership", "Membership details", VerifiedRoundedIcon, "form", [
    text("membershipNumber", "Membership number"),
    pick("membershipStatus", "Status", CA_STATUS),
    pick("caLevel", "Current level", ["CA Foundation", "CA Intermediate", "CA Final", "Qualified CA"]),
    num("registrationYear", "Registration year"),
  ]),
  step("articleship", "Articleship", "Article training", AssignmentRoundedIcon, "list", [
    text("firmName", "Firm name", { required: true }),
    text("location", "Location"),
    date("startDate", "Start date"),
    date("endDate", "End date"),
    check("isCurrent", "I currently work here"),
    area("description", "Work done"),
  ]),
  step("domainExpertise", "Domain Expertise", "Audit, tax, finance…", DomainRoundedIcon, "list", [
    text("domain", "Domain", { required: true }),
    num("yearsOfExperience", "Years of experience"),
    area("description", "Description"),
  ]),
  step("cmaMembership", "ICMAI Membership", "Membership details", VerifiedRoundedIcon, "form", [
    text("membershipNumber", "Membership number"),
    pick("membershipStatus", "Status", CMA_STATUS),
    pick("cmaLevel", "Current level", ["CMA Foundation", "CMA Intermediate", "CMA Final", "Qualified CMA"]),
    num("registrationYear", "Registration year"),
  ]),
  step("training", "Practical Training", "Industrial training", AssignmentRoundedIcon, "list", [
    text("organization", "Organisation", { required: true }),
    text("role", "Role"),
    date("startDate", "Start date"),
    date("endDate", "End date"),
    area("description", "Description"),
  ]),
  step("internships", "Internships", "Training & internships", WorkRoundedIcon, "list", [
    text("companyName", "Company", { required: true }),
    text("role", "Role"),
    date("startDate", "Start date"),
    date("endDate", "End date"),
    area("description", "Description"),
  ]),
  step("subjects", "Subjects Taught", "Courses you teach", CastForEducationRoundedIcon, "list", [
    text("subjectName", "Subject", { required: true }),
    text("level", "Level / class"),
    text("institution", "Institution"),
    num("yearsOfExperience", "Years of experience"),
  ]),
];

export const STEP_CATALOG: Readonly<Record<StepKey, StepMeta>> = Object.freeze(
  Object.fromEntries(CATALOG_LIST.map((s) => [s.key, s])),
);

export const getStepMeta = (key: StepKey): StepMeta | undefined => STEP_CATALOG[key];

/* ------------------------------------------------------------ step layout */
/** Always present, in this order (extras are inserted between the two groups). */
export const COMMON_STEPS_BEFORE: StepKey[] = [
  "personal", "summary", "contact", "social", "educations", "experiences",
];
export const COMMON_STEPS_AFTER: StepKey[] = ["certificates", "achievements", "languages"];
/** Template + settings are always last (type "gallery" handled in ProfilePage). */
export const FINAL_STEPS: StepKey[] = ["template", "settings"];

/** Users who never chose a profession keep the original step set. */
const LEGACY_STEPS: StepKey[] = [
  "personal", "summary", "contact", "social", "skills", "educations", "experiences",
  "projects", "certificates", "achievements", "languages", ...FINAL_STEPS,
];

/* ------------------------------------------------------------- professions */
const profession = (
  p: Omit<ProfessionDef, "extraSteps">,
): ProfessionDef => ({
  ...p,
  extraSteps: p.optionalSteps.map((k) => ({
    key: k, title: STEP_CATALOG[k].title, type: STEP_CATALOG[k].type,
  })),
});

export const PROFESSIONS: ProfessionDef[] = [
  profession({
    id: "doctor",
    title: "Doctor / Medical",
    description: "MBBS, MD, dentists, nurses and healthcare professionals.",
    icon: MedicalServicesRoundedIcon,
    accent: "#0891b2",
    gradient: "linear-gradient(135deg,#06b6d4 0%,#2563eb 100%)",
    optionalSteps: ["medicalRegistration", "specializations", "clinicalExperience", "research", "skills", "projects"],
    defaultSteps: ["medicalRegistration", "specializations", "clinicalExperience", "research"],
  }),
  profession({
    id: "engineering",
    title: "Engineering",
    description: "Students and engineers across all branches.",
    icon: EngineeringRoundedIcon,
    accent: "#4f46e5",
    gradient: "linear-gradient(135deg,#3b82f6 0%,#6366f1 100%)",
    optionalSteps: ["skills", "projects", "internships"],
    defaultSteps: ["skills", "projects", "internships"],
  }),
  profession({
    id: "law",
    title: "Law / Legal",
    description: "Law students, advocates and legal consultants.",
    icon: GavelRoundedIcon,
    accent: "#7c3aed",
    gradient: "linear-gradient(135deg,#8b5cf6 0%,#2563eb 100%)",
    optionalSteps: ["barCouncil", "practiceAreas", "moots", "legalPublications", "skills"],
    defaultSteps: ["barCouncil", "practiceAreas", "moots", "legalPublications"],
  }),
  profession({
    id: "ca",
    title: "Chartered Accountant",
    description: "CA, CA Inter / Final students and article assistants.",
    icon: AccountBalanceRoundedIcon,
    accent: "#059669",
    gradient: "linear-gradient(135deg,#10b981 0%,#2563eb 100%)",
    optionalSteps: ["caMembership", "articleship", "skills", "domainExpertise", "projects"],
    defaultSteps: ["caMembership", "articleship", "skills", "domainExpertise"],
  }),
  profession({
    id: "cma",
    title: "CMA (Cost Accountant)",
    description: "CMA students and qualified cost & management accountants.",
    icon: CalculateRoundedIcon,
    accent: "#d97706",
    gradient: "linear-gradient(135deg,#f59e0b 0%,#2563eb 100%)",
    optionalSteps: ["cmaMembership", "training", "skills", "projects"],
    defaultSteps: ["cmaMembership", "training", "skills"],
  }),
  profession({
    id: "it",
    title: "IT / Software",
    description: "Developers, designers, data and cloud professionals.",
    icon: TerminalRoundedIcon,
    accent: "#2563eb",
    gradient: "linear-gradient(135deg,#0ea5e9 0%,#7c3aed 100%)",
    optionalSteps: ["skills", "projects", "internships"],
    defaultSteps: ["skills", "projects"],
  }),
  profession({
    id: "teacher",
    title: "Teaching / Academia",
    description: "Teachers, professors and researchers.",
    icon: SchoolRoundedIcon,
    accent: "#db2777",
    gradient: "linear-gradient(135deg,#ec4899 0%,#3b82f6 100%)",
    optionalSteps: ["subjects", "research", "skills"],
    defaultSteps: ["subjects", "research"],
  }),
  profession({
    id: "business",
    title: "Business / Management",
    description: "MBA, sales, marketing, HR and operations.",
    icon: BusinessCenterRoundedIcon,
    accent: "#0d9488",
    gradient: "linear-gradient(135deg,#14b8a6 0%,#1d4ed8 100%)",
    optionalSteps: ["skills", "projects", "internships"],
    defaultSteps: ["skills", "projects"],
  }),
];

const PROFESSION_BY_ID = new Map(PROFESSIONS.map((p) => [p.id, p]));

/** Returns undefined for unknown / legacy ids (e.g. a previously stored "other"). */
export const getProfession = (id?: string | null): ProfessionDef | undefined =>
  id ? PROFESSION_BY_ID.get(id as ProfessionId) : undefined;

/** Optional steps as metadata, for the checkbox page. */
export const getOptionalSteps = (id?: string | null): StepMeta[] =>
  (getProfession(id)?.optionalSteps ?? []).map((k) => STEP_CATALOG[k]);

/** Allowed optional steps only, de-duplicated, in canonical order (mirrors the backend). */
export const sanitizeSelection = (
  id?: string | null,
  selected?: readonly string[] | null,
): StepKey[] => {
  const p = getProfession(id);
  if (!p) return [];
  const source = selected ?? p.defaultSteps;
  return p.optionalSteps.filter((k) => source.includes(k));
};

/**
 * Full ordered step list shown in the sidebar / form flow:
 * common (before) + chosen extras + common (after) + template + settings.
 */
export const buildSteps = (
  id?: string | null,
  selected?: readonly string[] | null,
): StepMeta[] => {
  const p = getProfession(id);
  const keys = p
    ? [...COMMON_STEPS_BEFORE, ...sanitizeSelection(p.id, selected), ...COMMON_STEPS_AFTER, ...FINAL_STEPS]
    : LEGACY_STEPS;
  return keys.map((k) => STEP_CATALOG[k]);
};