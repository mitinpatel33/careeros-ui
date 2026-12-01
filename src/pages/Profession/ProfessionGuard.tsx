import { Box, Button, Typography } from "@mui/material";
import { Navigate, Outlet } from "react-router-dom";
import Loader from "../../components/common/Loader";
import { useProfession } from "./UseProfession";

const ProfessionGuard = () => {
    const { profession, isLoading, isError } = useProfession();

    if (isLoading) {
        return (
            <Loader
                messages={["Loading your profile…"]}
                minHeight={{ xs: 240, sm: 320 }}
            />
        );
    }

    if (isError) {
        return (
            <Box sx={{ textAlign: "center", mt: 6 }}>
                <Typography color="error" sx={{ fontWeight: 700 }}>
                    Could not load your profile.
                </Typography>
                <Button
                    variant="contained"
                    sx={{ mt: 2, borderRadius: "12px" }}
                    onClick={() => window.location.reload()}
                >
                    Retry
                </Button>
            </Box>
        );
    }

    if (!profession) {
        return <Navigate to="/candidate/profession" replace />;
    }

    return <Outlet />;
};

export default ProfessionGuard;