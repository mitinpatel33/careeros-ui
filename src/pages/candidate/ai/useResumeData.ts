import { useEffect, useState } from "react";
import { useLazyGetAiResumeDataQuery } from "../../../services/aiBuilderApi";

/** Live preview data. Refetched (debounced) whenever `trigger` changes, i.e. when a section is finished. */
export function useResumeData(enabled: boolean, trigger: string) {
  const [load] = useLazyGetAiResumeDataQuery();
  const [data, setData] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;
    const t = setTimeout(async () => {
      try {
        const r = await load().unwrap();
        if (!cancelled) setData(r);
      } catch {
        /* preview is optional */
      }
    }, 500);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [enabled, trigger, load]);

  return data;
}
