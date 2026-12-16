import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  useLazyGetAiReviewQuery,
  useLazyGetAiSessionQuery,
  useSendAiMutation,
  useStartAiMutation,
} from "../../../services/aiBuilderApi";
import type { AiMessage, AiTurn, SendPayload } from "../../../types/aiBuilder";
import { apiErr } from "./aiUtils";

export interface ChatItem { id: string; role: "ai" | "user"; type: string; text: string; animate?: boolean }
export interface Failure { message: string; retry: () => void }

let counter = 0;
const toItem = (m: AiMessage): ChatItem => ({ id: `m${++counter}`, role: m.role, type: m.type ?? "text", text: m.text });
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const reduced = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Chat state machine for AI mode.
 * - `turn` is the server's latest view (input spec, progress, warning, review)
 * - `log` is the visible conversation; AI messages are revealed one by one ("typing")
 * - the composer stays disabled while a request is in flight or messages are being revealed
 */
export function useAiBuilder() {
  const [loadSession] = useLazyGetAiSessionQuery();
  const [loadReview] = useLazyGetAiReviewQuery();
  const [sendMut] = useSendAiMutation();
  const [startMut] = useStartAiMutation();

  const [turn, setTurn] = useState<AiTurn | null>(null);
  const [log, setLog] = useState<ChatItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [typing, setTyping] = useState(false);
  const [failed, setFailed] = useState<Failure | null>(null);
  const run = useRef(0); // bumped to cancel an in-progress reveal

  useEffect(() => {
    return () => {
      run.current += 1;
    };
  }, []);

  /* ------------------------------ first load ----------------------------- */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await loadSession().unwrap();
        if (cancelled) return;
        if (r.exists) {
          const history = r.transcript ?? [];
          const last = history[history.length - 1]?.text;
          const fresh = r.stage === "review" ? [] : r.messages.filter((m) => m.text !== last);
          setLog([...history, ...fresh].map(toItem));
        }
        setTurn(r);
      } catch (e) {
        if (!cancelled) setFailed({ message: apiErr(e).message, retry: () => window.location.reload() });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadSession]);

  /* ------------------------------- reveal -------------------------------- */
  const reveal = useCallback(async (msgs: AiMessage[], next: AiTurn) => {
    const id = ++run.current;
    const fast = reduced();
    setTyping(true);
    for (let i = 0; i < msgs.length; i += 1) {
      if (!fast) await sleep(i === 0 ? 300 : Math.min(650, 200 + msgs[i].text.length * 6));
      if (run.current !== id) return;
      setLog((l) => [...l, { ...toItem(msgs[i]), animate: true }]);
    }
    if (run.current !== id) return;
    setTyping(false);
    setTurn(next);
  }, []);

  /* -------------------------------- start -------------------------------- */
  const start = useCallback(
    async (mode: "fresh" | "continue") => {
      setBusy(true);
      setFailed(null);
      try {
        const next = await startMut({ mode }).unwrap();
        setBusy(false);
        setLog([]);
        await reveal(next.messages, next);
      } catch (e) {
        setBusy(false);
        const er = apiErr(e);
        toast.error(er.message);
        setFailed({ message: er.message, retry: () => void start(mode) });
      }
    },
    [startMut, reveal],
  );

  /* --------------------------------- send -------------------------------- */
  const send = useCallback(
    async (payload: SendPayload, label?: string, silent = false) => {
      if (busy || typing) return;
      setFailed(null);
      const shown = label ?? payload.text?.trim();
      if (!silent && shown) setLog((l) => [...l, { id: `m${++counter}`, role: "user", type: "text", text: shown }]);
      setBusy(true);
      try {
        let next: AiTurn;
        try {
          next = await sendMut(payload).unwrap();
        } catch (e) {
          if (apiErr(e).status !== 409) throw e;
          await sleep(700); // a duplicate click was still processing: retry once
          next = await sendMut(payload).unwrap();
        }
        setBusy(false);
        if (payload.action === "confirm_reset") setLog([]);
        await reveal(next.messages, next);
      } catch (e) {
        setBusy(false);
        const er = apiErr(e);
        toast.error(er.message);
        setFailed({ message: er.message, retry: () => void send(payload, label, true) });
      }
    },
    [busy, typing, sendMut, reveal],
  );

  /** Re-read permissions after paying / publishing / editing outside the chat. */
  const refreshReview = useCallback(async () => {
    try {
      const r = await loadReview().unwrap();
      setTurn((t) => (t ? { ...t, review: r.review } : t));
    } catch {
      /* non-critical */
    }
  }, [loadReview]);

  return { turn, log, loading, busy, typing, failed, start, send, refreshReview };
}