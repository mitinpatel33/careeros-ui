export const ROUTES = {
  AUTH: {
    LOGIN: "/login",
    REGISTER: "/register",
    FORGOT_PASSWORD: "/forgot-password",
    RESET_PASSWORD: "/reset-password",
    VERIFY_OTP: "/verify-otp",
  },

  CANDIDATE: {
    ROOT: "/candidate",
    DASHBOARD: "/candidate/dashboard",
    PROFILE: "/candidate/profile",
    PROFESSION: "/candidate/profession",
    PROFESSION_STEP: "/candidate/profession/step",
    RESUME_BUILDER: "/candidate/resume-builder",
    RESUME_UPLOAD: "/candidate/resume-upload",
    RESUME_THEMES: "/candidate/resume-themes",
  },

  COMPANY: {
    ROOT: "/company",
    DASHBOARD: "/company/dashboard",
    PROFILE: "/company/profile",
    USERS: "/company/users",
    JOBS: "/company/jobs",
    CANDIDATES: "/company/candidates",
    REVIEW: "/company/review",
    PIPELINE: "/company/pipeline",
    INTERVIEWS: "/company/interviews",
    EMAILS: "/company/emails",
    ANALYTICS: "/company/analytics",
  },

  ADMIN: {
    ROOT: "/admin",
    DASHBOARD: "/admin/dashboard",
  },
};