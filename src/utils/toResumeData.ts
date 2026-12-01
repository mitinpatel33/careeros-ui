/**
 * API data -> the shape every resume template already reads.
 *
 * Profession sections are folded into the standard resume sections, so all templates
 * show them with their existing design and none of the template files need changes.
 * Accepts both GET /candidate/profile/sections and GET /public/resume/:slug.
 */
type Row = Record<string, any>;

const list = (value: unknown): Row[] => (Array.isArray(value) ? value : []);
const join = (...parts: unknown[]) => parts.filter(Boolean).join(" · ");
const year = (value?: string) => (value ? String(value).slice(0, 4) : "");

const LEVEL_ALIAS: Record<string, string> = { Basic: "Beginner" };

export const toResumeData = (source: Row = {}) => {
  const d: Row = { ...source, ...(source.extras ?? {}) };

  /* ---- hands-on work -> Experience ---- */
  const work = (rows: unknown, nameKey: string, fallbackRole: string) =>
    list(rows).map((x) => ({
      companyName: x[nameKey],
      designation: x.role || fallbackRole,
      location: x.location || x.department,
      startDate: x.startDate,
      endDate: x.endDate,
      isCurrentCompany: Boolean(x.isCurrent),
      description: x.description,
    }));

  const experience = [
    ...list(d.experiences ?? d.experience),
    ...work(d.clinicalExperience, "hospitalName", "Clinical Training"),
    ...work(d.articleship, "firmName", "Article Assistant"),
    ...work(d.training, "organization", "Practical Training"),
    ...work(d.internships, "companyName", "Intern"),
  ];

  /* ---- areas of expertise -> Skills ---- */
  const expertise = (rows: unknown, nameKey: string) =>
    list(rows).map((x) => ({
      skillName: x[nameKey],
      proficiency: LEVEL_ALIAS[x.level] ?? x.level,
      experienceInYears: x.yearsOfExperience,
    }));

  const skills = [
    ...list(d.skills),
    ...expertise(d.specializations, "specializationName"),
    ...expertise(d.practiceAreas, "areaName"),
    ...expertise(d.domainExpertise, "domain"),
    ...list(d.subjects).map((x) => ({
      skillName: x.subjectName,
      experienceInYears: x.yearsOfExperience,
    })),
  ];

  /* ---- publications and moots -> Achievements ---- */
  const publications = [...list(d.research), ...list(d.legalPublications)].map(
    (x) => ({
      title: x.title,
      description: join(
        x.publisher,
        year(x.publicationDate),
        x.url,
        x.description,
      ),
      achievementDate: x.publicationDate,
    }),
  );
  const moots = list(d.moots).map((x) => ({
    title: x.eventName,
    description: join(x.role, x.organization, year(x.eventDate), x.description),
    achievementDate: x.eventDate,
  }));
  const achievements = [...list(d.achievements), ...publications, ...moots];

  /* ---- registrations and memberships -> Certificates ---- */
  const credentials: Row[] = [];
  const addCredential = (name: string, issuedBy?: string) => {
    if (name) credentials.push({ certificateName: name, issuedBy });
  };
  const med = d.medicalRegistration;
  if (med?.registrationNumber) {
    addCredential(
      join(
        `Medical Registration No. ${med.registrationNumber}`,
        med.registrationYear,
        med.licenseValidTill && `Valid till ${year(med.licenseValidTill)}`,
      ),
      med.registrationCouncil,
    );
  }
  const bar = d.barCouncil;
  if (bar?.enrollmentNumber) {
    addCredential(
      join(
        `Bar Enrolment No. ${bar.enrollmentNumber}`,
        bar.enrollmentYear,
        bar.courtOfPractice,
      ),
      bar.barCouncilName,
    );
  }
  const ca = d.caMembership;
  if (ca)
    addCredential(
      join(ca.caLevel, ca.membershipStatus, ca.membershipNumber),
      "ICAI",
    );
  const cma = d.cmaMembership;
  if (cma)
    addCredential(
      join(cma.cmaLevel, cma.membershipStatus, cma.membershipNumber),
      "ICMAI",
    );

  const certificates = [...credentials, ...list(d.certificates)];

  return {
    personal: d.personal,
    contact: d.contact,
    summary: d.summary,
    social: d.social,
    skills,
    education: list(d.educations ?? d.education),
    experience,
    projects: list(d.projects),
    certificates,
    certifications: certificates, // some templates read this name
    achievements,
    languages: list(d.languages),
  };
};
