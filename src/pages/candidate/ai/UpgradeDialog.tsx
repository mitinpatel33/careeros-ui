import { Dialog, useMediaQuery, useTheme } from "@mui/material";
import PricingStep from "../../payment/PricingStep";
import type { PlanId } from "../../../types/plans";

interface Props {
  open: boolean;
  plan: PlanId;
  user: { name: string; email: string };
  onClose: () => void;
  /** called after a successful payment */
  onPaid: () => void;
}

/** Reuses your existing PricingStep (plans, billing toggle, Razorpay checkout) inside a dialog. */
const UpgradeDialog = ({ open, plan, user, onClose, onPaid }: Props) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={fullScreen}
      fullWidth
      maxWidth="lg"
      slotProps={{ paper: { sx: { borderRadius: fullScreen ? 0 : "28px", bgcolor: "#f8faff", p: { xs: 0.5, sm: 1.5 } } } }}
    >
      <PricingStep
        user={user}
        highlight={plan}
        onBack={onClose}
        onDone={() => {
          onPaid();
          onClose();
        }}
      />
    </Dialog>
  );
};

export default UpgradeDialog;
