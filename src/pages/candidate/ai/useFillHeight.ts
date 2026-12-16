import { useLayoutEffect, useState } from "react";

/** Height from the element's top to the bottom of the screen, so the page itself never scrolls. */
export function useFillHeight(min = 420) {
  // callback ref: also works when the element appears after a loading screen
  const [el, ref] = useState<HTMLDivElement | null>(null);
  const [height, setHeight] = useState<number>();

  useLayoutEffect(() => {
    if (!el) return undefined;
    const viewport = window.visualViewport;
    const measure = () => {
      let top = el.getBoundingClientRect().top;
      let bottomGap = 0; // padding, border and margin of the layout wrappers
      for (let p = el.parentElement; p; p = p.parentElement) {
        const style = getComputedStyle(p);
        top += p.scrollTop;
        bottomGap +=
          parseFloat(style.paddingBottom) +
          parseFloat(style.borderBottomWidth) +
          parseFloat(style.marginBottom);
      }
      const screen = viewport?.height ?? window.innerHeight; // shrinks with the phone keyboard
      setHeight(Math.max(min, Math.floor(screen - top - bottomGap)));
    };

    measure();
    const observer = new ResizeObserver(measure);
    if (el.parentElement) observer.observe(el.parentElement);
    window.addEventListener("resize", measure);
    viewport?.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      viewport?.removeEventListener("resize", measure);
    };
  }, [el, min]);

  return { ref, height };
}
