import { useMemo } from "react";
import ProfileCrudStep, { type FieldConfig } from "./ProfileCrudStep";
import type { StepMeta } from "../../Profession/ProfessionConfig";


type Item = Record<string, any>;

type Props = {
    step: StepMeta;
    items: Item[];
    isFirst?: boolean;
    isLast?: boolean;
    onBack?: () => void;
    onSave: (items: Item[]) => Promise<void>;
};

/** One list component for every profession-specific list (driven by ProfessionConfig). */
const GenericListStep = ({ step, items, onSave, ...nav }: Props) => {
    const defs = step.fields ?? [];
    const Icon = step.icon;

    const fields: FieldConfig<Item>[] = defs.map((f) => ({
        name: f.name,
        label: f.required ? `${f.label} *` : f.label,
        type: f.type,
        rows: f.type === "textarea" ? 4 : undefined,
        options: f.options?.map((o) => ({ label: o, value: o })),
    }));

    const defaultItem: Item = Object.fromEntries(
        defs.map((f) => [f.name, f.type === "checkbox" ? false : ""]),
    );

    // API dates are ISO strings; <input type="date"> needs yyyy-MM-dd
    const rows = useMemo(
        () =>
            items.map((item) => {
                const row = { ...item };
                for (const f of step.fields ?? []) {
                    if (f.type === "date" && row[f.name]) row[f.name] = String(row[f.name]).slice(0, 10);
                }
                return row;
            }),
        [items, step],
    );

    // const validateItem = (item: Item) => {
    //     const missing = defs.find((f) => f.required && !String(item[f.name] ?? "").trim());
    //     if (missing) return `${missing.label} is required.`;
    //     if (item.startDate && item.endDate && item.endDate < item.startDate) {
    //         return "End date cannot be before start date.";
    //     }
    //     return null;
    // };

    const [primary, ...rest] = defs;

    return (
        <ProfileCrudStep<Item>
            {...nav}
            title={step.title}
            subtitle={step.subtitle}
            icon={<Icon />}
            items={rows}
            defaultItem={defaultItem}
            fields={fields}
            // validateItem={validateItem}
            getTitle={(item) => String(item[primary?.name] ?? "")}
            getSubtitle={(item) =>
                rest
                    .filter((f) => f.type !== "textarea" && f.type !== "checkbox" && item[f.name])
                    .slice(0, 2)
                    .map((f) => String(item[f.name]))
                    .join(" · ")
            }
            onSave={onSave}
        />
    );
};

export default GenericListStep;