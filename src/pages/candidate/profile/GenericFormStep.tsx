import { useMemo, useState } from "react";
import { Button, Grid, Stack } from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import { useForm } from "react-hook-form";
import AppFormField from "../../../components/common/AppFormField";
import AppButton from "../../../components/common/AppButton";
import AnimatedSectionCard from "../../../components/common/AnimatedSectionCard";
import type { StepMeta } from "../../Profession/ProfessionConfig";

type Values = Record<string, any>;

type Props = {
    step: StepMeta;
    defaultValues?: Values | null;
    isFirst?: boolean;
    onBack?: () => void;
    onSubmit: (values: Values) => Promise<void>;
};

/** One form component for every profession-specific single section. */
const GenericFormStep = ({ step, defaultValues, isFirst, onBack, onSubmit }: Props) => {
    const fields = step.fields ?? [];
    const Icon = step.icon;
    const [saving, setSaving] = useState(false);

    const values = useMemo<Values>(
        () =>
            Object.fromEntries(
                (step.fields ?? []).map((f) => {
                    const raw = defaultValues?.[f.name];
                    if (f.type === "checkbox") return [f.name, Boolean(raw)];
                    if (f.type === "date") return [f.name, raw ? String(raw).slice(0, 10) : ""];
                    return [f.name, raw ?? ""];
                }),
            ),
        [step, defaultValues],
    );

    const { control, handleSubmit } = useForm<Values>({ values });

    const submit = async (data: Values) => {
        setSaving(true);
        try {
            await onSubmit(data);
        } finally {
            setSaving(false);
        }
    };

    return (
        <AnimatedSectionCard title={step.title} subtitle={step.subtitle} icon={<Icon />}>
            <form onSubmit={handleSubmit(submit)} noValidate>
                <Grid container spacing={2}>
                    {fields.map((f) => (
                        <Grid key={f.name} size={{ xs: 12, sm: f.half ? 6 : 12 }}>
                            <AppFormField<Values>
                                name={f.name}
                                control={control}
                                label={f.label}
                                type={f.type}
                                rows={f.type === "textarea" ? 4 : undefined}
                                options={f.options?.map((o) => ({ label: o, value: o }))}
                            />
                        </Grid>
                    ))}
                </Grid>

                {/* same footer as ProfileItemList, so form and list steps match */}
                <Stack direction="row" sx={{ justifyContent: "space-between", mt: 3, gap: 1.5 }}>
                    <Button
                        type="button"
                        variant="outlined"
                        startIcon={<ArrowBackRoundedIcon />}
                        disabled={isFirst || saving}
                        onClick={onBack}
                        sx={{ height: 48, borderRadius: "16px", textTransform: "none", px: 3, fontWeight: 800 }}
                    >
                        Back
                    </Button>
                    <AppButton type="submit" fullWidth={false} loading={saving} endIcon={<ArrowForwardRoundedIcon />}>
                        Save & Continue
                    </AppButton>
                </Stack>
            </form>
        </AnimatedSectionCard>
    );
};

export default GenericFormStep;