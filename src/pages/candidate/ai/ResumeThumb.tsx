import { memo, useEffect, useRef, useState } from "react";
import { Box } from "@mui/material";
import type { TemplateRegistryEntry } from "../../../components/templates/NewTemplate/registry";

interface Props {
  Component: TemplateRegistryEntry["Component"];
  data: unknown;
  priority?: boolean;
}

/** A4 (794x1123) resume scaled into its container. Renders lazily (IntersectionObserver). */
const ResumeThumb = memo(({ Component, data, priority = false }: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);
  const [visible, setVisible] = useState(priority);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => el.clientWidth > 0 && setScale(el.clientWidth / 794);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (visible) return undefined;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const t = setTimeout(() => setVisible(true), 0);
      return () => clearTimeout(t);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "250px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visible]);

  return (
    <Box
      ref={ref}
      sx={{
        width: "100%",
        pt: "141.4%",
        position: "relative",
        overflow: "hidden",
        bgcolor: "#fff",
        borderRadius: "12px",
        boxShadow: "0 4px 14px rgba(0,0,0,.08)",
        contain: "layout style paint",
      }}
    >
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 794,
          height: 1123,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        {visible && data ? (
          <Component data={data} />
        ) : (
          <Box
            sx={{
              width: "100%",
              height: "100%",
              background: "linear-gradient(110deg,#f1f5f9 30%,#f8fafc 50%,#f1f5f9 70%)",
              backgroundSize: "200% 100%",
              animation: "aiShimmer 1.4s linear infinite",
              "@keyframes aiShimmer": { to: { backgroundPosition: "-200% 0" } },
            }}
          />
        )}
      </Box>
    </Box>
  );
});
ResumeThumb.displayName = "ResumeThumb";

export default ResumeThumb;
