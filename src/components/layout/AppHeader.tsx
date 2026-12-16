import {
  AppBar,
  Avatar,
  Box,
  IconButton,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import { Logout, Menu, Notifications } from "@mui/icons-material";
import type { PortalType } from "./sidebarMenus";
import { useNavigate } from "react-router-dom";
import { useLogoutMutation } from "../../services/authApi";
import { useAppDispatch, useAppSelector } from "../../hooks/useLogin";
import { logout as logoutAction } from "../../store/auth/authSlice";

type Props = {
  portal: PortalType;
  onMenuClick: () => void;
};

const headerTitle = {
  candidate: "Candidate Portal 🚀",
  company: "Company Portal 💼",
  admin: "Admin Panel ⚡",
};

const headerSubtitle = {
  candidate: "Build resume, select theme and publish live profile",
  company: "Manage hiring, candidates and interviews",
  admin: "Manage users, companies, billing and platform",
};

const getInitials = (name?: string, fallback = "U") => {
  if (!name) return fallback;
  const parts = name.trim().split(" ");
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

const AppHeader = ({ portal, onMenuClick }: Props) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const [logoutApi, { isLoading }] = useLogoutMutation();

  const isCandidate = portal === "candidate";

  const avatarText = user?.fullName
    ? getInitials(user.fullName)
    : portal === "candidate"
      ? "C"
      : portal === "company"
        ? "HR"
        : "SA";

  // same see-through tint as the sidebar
  const themeStyles = {
    headerBg: isCandidate
      ? "rgba(235, 242, 255, 0.2)"
      : "rgba(245, 235, 255, 0.2)",
    headerBorder: isCandidate
      ? "rgba(147, 197, 253, 1.35)"
      : "rgba(216, 180, 254, 1.35)",
    titleColor: isCandidate ? "#1d4ed8" : "#6b21a8",
    subtitleColor: isCandidate ? "#3b82f6" : "#9333ea",
    iconColor: isCandidate ? "#2563eb" : "#9333ea",
    avatarGradient: isCandidate
      ? "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)"
      : "linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)",
    avatarShadow: isCandidate
      ? "0 4px 14px rgba(37, 99, 235, 0.35)"
      : "0 4px 14px rgba(168, 85, 247, 0.35)",
    headerShadow: isCandidate
      ? "0 8px 24px -8px rgba(37, 99, 235, 0.12)"
      : "0 8px 24px -8px rgba(168, 85, 247, 0.12)",
    btnHoverShadow: isCandidate
      ? "0 4px 12px rgba(37, 99, 235, 0.2)"
      : "0 4px 12px rgba(147, 51, 234, 0.2)",
  };

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem("refreshToken");
      if (refreshToken) {
        await logoutApi({ refreshToken }).unwrap();
      }
    } catch (error) {
      console.error("Backend logout failed or session expired:", error);
    } finally {
      dispatch(logoutAction());
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      navigate("/login");
    }
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2 }, pb: 0 }}>
      <AppBar
        position="static"
        elevation={0}
        sx={{
          background: themeStyles.headerBg,
          backdropFilter: "blur(12px) saturate(160%)",
          WebkitBackdropFilter: "blur(12px) saturate(160%)",
          borderRadius: "20px",
          border: `1px solid ${themeStyles.headerBorder}`,
          boxShadow: themeStyles.headerShadow,
          transition: "all 0.3s ease",
        }}
      >
        <Toolbar
          sx={{
            justifyContent: "space-between",
            px: { xs: 2, sm: 3 },
            py: 1,
            minHeight: "64px !important",
          }}
        >
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
            <IconButton
              onClick={onMenuClick}
              sx={{
                display: { xs: "inline-flex", md: "none" },
                bgcolor: "rgba(255, 255, 255, 0.92)",
                color: themeStyles.iconColor,
                "&:hover": { bgcolor: "#ffffff" },
              }}
            >
              <Menu />
            </IconButton>

            <Box>
              <Typography
                sx={{
                  fontWeight: 800,
                  fontSize: { xs: "1rem", sm: "1.15rem" },
                  color: themeStyles.titleColor,
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  letterSpacing: "-0.02em",
                }}
              >
                {headerTitle[portal]}
              </Typography>

              <Typography
                sx={{
                  fontSize: { xs: 11, sm: 12 },
                  color: themeStyles.subtitleColor,
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontWeight: 600,
                  mt: 0.2,
                }}
              >
                {headerSubtitle[portal]}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
            <IconButton
              sx={{
                bgcolor: "rgba(255, 255, 255, 0.92)",
                color: themeStyles.iconColor,
                transition: "all 0.2s ease-in-out",
                "&:hover": {
                  bgcolor: "#ffffff",
                  transform: "translateY(-1px)",
                  boxShadow: themeStyles.btnHoverShadow,
                },
              }}
            >
              <Notifications sx={{ fontSize: 20 }} />
            </IconButton>

            <Avatar
              sx={{
                width: 40,
                height: 40,
                background: themeStyles.avatarGradient,
                boxShadow: themeStyles.avatarShadow,
                fontWeight: 700,
                cursor: "pointer",
                fontSize: 13,
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                border: "2px solid #ffffff",
                transition: "all 0.2s ease-in-out",
                "&:hover": { transform: "scale(1.05)" },
              }}
              onClick={() => navigate(`/${portal}/profile`)}
            >
              {avatarText}
            </Avatar>

            <IconButton
              onClick={handleLogout}
              disabled={isLoading}
              sx={{
                bgcolor: "rgba(254, 242, 242, 0.95)",
                color: "#dc2626",
                transition: "all 0.2s ease-in-out",
                "&:hover": {
                  bgcolor: "#fee2e2",
                  transform: "translateY(-1px)",
                  boxShadow: themeStyles.btnHoverShadow,
                },
              }}
            >
              <Logout sx={{ fontSize: 20 }} />
            </IconButton>
          </Stack>
        </Toolbar>
      </AppBar>
    </Box>
  );
};

export default AppHeader;
