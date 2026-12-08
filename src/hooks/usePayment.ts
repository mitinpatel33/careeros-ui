import { useCallback, useEffect, useRef, useState } from "react";
import {
  useCheckPaymentMutation,
  useCreateOrderMutation,
  useQuoteMutation,
  useVerifyPaymentMutation,
  type Quote,
  type RazorpaySuccess,
  type VerifyResponse,
} from "../services/paymentsApi";
import type { Billing, PlanId } from "../types/plans";

export type PayStatus =
  | "idle"
  | "creating"
  | "checkout"
  | "verifying"
  | "success"
  | "pending"
  | "failed"
  | "cancelled";

const SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";
const PENDING_KEY = "cos_pending_order";
const PENDING_TTL_MS = 30 * 60 * 1000;
const PENDING_TEXT =
  "We have not confirmed your payment yet. If money was debited, please do not pay again. Your plan activates automatically once it is confirmed.";
const RETRY_DELAYS_MS = [1000, 1500, 2500, 4000];
const FAILED_CODES = [
  "PAYMENT_FAILED",
  "INVALID_SIGNATURE",
  "SIGNATURE_MISMATCH",
  "PAYMENT_MISMATCH",
];

/* eslint-disable @typescript-eslint/no-explicit-any */
let scriptPromise: Promise<void> | null = null;
const loadCheckout = () => {
  if ((window as any).Razorpay) return Promise.resolve();
  scriptPromise ||= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      scriptPromise = null;
      s.remove();
      reject(new Error("load"));
    };
    document.body.appendChild(s);
  });
  return scriptPromise;
};

const messageOf = (e: unknown, fallback: string) =>
  (e as { data?: { message?: string } })?.data?.message ??
  (e as { error?: string })?.error ??
  fallback;
const codeOf = (e: unknown) => (e as { data?: { code?: string } })?.data?.code;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const rememberOrder = (id: string) => {
  try {
    sessionStorage.setItem(PENDING_KEY, JSON.stringify({ id, at: Date.now() }));
  } catch {
    /* ignore */
  }
};
const forgetOrder = () => {
  try {
    sessionStorage.removeItem(PENDING_KEY);
  } catch {
    /* ignore */
  }
};

export const useRazorpay = (user: {
  name: string;
  email: string;
  phone?: string;
}) => {
  const [status, setStatus] = useState<PayStatus>("idle");
  const [error, setError] = useState<string>();
  const [result, setResult] = useState<VerifyResponse>();
  const [quote, setQuote] = useState<Quote>();
  const [quoting, setQuoting] = useState(false);
  const [quoteError, setQuoteError] = useState<string>();
  const [recovered, setRecovered] = useState(false);

  const lock = useRef(false);
  const settled = useRef(false);
  const handled = useRef(false); // true once Razorpay's success handler fired

  const [quoteMutation] = useQuoteMutation();
  const [createOrder] = useCreateOrderMutation();
  const [verifyPayment] = useVerifyPaymentMutation();
  const [checkPayment] = useCheckPaymentMutation();

  const finish = useCallback((next: PayStatus, message?: string) => {
    lock.current = false;
    if (next !== "pending") forgetOrder();
    setError(message);
    setStatus(next);
  }, []);

  /** Pick up a payment that completed while the tab was closed or reloaded. */
  useEffect(() => {
    let raw: string | null = null;
    try {
      raw = sessionStorage.getItem(PENDING_KEY);
    } catch {
      /* ignore */
    }
    if (!raw) return;
    try {
      const { id, at } = JSON.parse(raw) as { id: string; at: number };
      if (Date.now() - at > PENDING_TTL_MS) return forgetOrder();
      checkPayment(id)
        .unwrap()
        .then((r) => {
          if (r.state === "paid") setRecovered(true);
          if (r.state !== "pending") forgetOrder();
        })
        .catch(() => undefined);
    } catch {
      forgetOrder();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchQuote = useCallback(
    async (planId: PlanId, billing: Billing) => {
      setQuote(undefined);
      setQuoteError(undefined);
      setQuoting(true);
      try {
        setQuote(await quoteMutation({ planId, billing }).unwrap());
      } catch (e) {
        setQuoteError(
          messageOf(e, "Could not load the price. Please try again."),
        );
      } finally {
        setQuoting(false);
      }
    },
    [quoteMutation],
  );

  /** verify once, then poll /status with backoff before showing "pending". */
  const confirm = async (response: RazorpaySuccess) => {
    if (settled.current) return;
    setStatus("verifying");

    for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
      if (settled.current) return;
      try {
        const r =
          attempt === 0
            ? await verifyPayment(response).unwrap()
            : await checkPayment(response.razorpay_order_id).unwrap();

        if (r.state === "paid") {
          settled.current = true;
          setResult(r);
          return finish("success");
        }
        if (r.state === "failed") {
          settled.current = true;
          return finish("failed", "Payment failed. You have not been charged.");
        }
        if (r.state === "refunded") {
          settled.current = true;
          return finish("failed", "This payment was refunded.");
        }
      } catch (e) {
        if (FAILED_CODES.includes(codeOf(e) ?? "")) {
          settled.current = true;
          return finish("failed", messageOf(e, "Payment verification failed"));
        }
      }
      if (attempt < RETRY_DELAYS_MS.length)
        await sleep(RETRY_DELAYS_MS[attempt]);
    }
    settled.current = true;
    finish("pending", PENDING_TEXT);
  };

  const pay = async (planId: PlanId, billing: Billing) => {
    if (lock.current) return;
    lock.current = true;
    settled.current = false;
    handled.current = false;
    setError(undefined);
    setResult(undefined);
    setStatus("creating");

    try {
      const [order] = await Promise.all([
        createOrder({ planId, billing }).unwrap(),
        loadCheckout(),
      ]);
      rememberOrder(order.orderId);
      let lastFailure: string | undefined;

      const checkout = new (window as any).Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: "Career OS",
        description:
          order.description || `${planId.toUpperCase()} (${billing})`,
        prefill: { name: user.name, email: user.email, contact: user.phone },
        theme: { color: "#2563eb" },
        handler: (response: RazorpaySuccess) => {
          handled.current = true;
          void confirm(response);
        },
        modal: {
          ondismiss: () => {
            if (settled.current || handled.current) return; // success handler owns the result
            setStatus("verifying");
            checkPayment(order.orderId)
              .unwrap()
              .then((r) => {
                if (settled.current || handled.current) return;
                settled.current = true;
                if (r.state === "paid") {
                  setResult(r);
                  finish("success");
                } else if (lastFailure) finish("failed", lastFailure);
                else finish("cancelled");
              })
              .catch(() => {
                if (settled.current || handled.current) return;
                settled.current = true;
                finish("pending", PENDING_TEXT);
              });
          },
        },
      });

      checkout.on("payment.failed", (r: any) => {
        lastFailure = r?.error?.description || "Payment failed. Please retry.";
      });

      setStatus("checkout");
      checkout.open();
    } catch (e) {
      finish(
        "failed",
        messageOf(
          e,
          "Could not start the payment. Check your connection and try again.",
        ),
      );
    }
  };

  const reset = useCallback(() => {
    lock.current = false;
    settled.current = false;
    handled.current = false;
    setStatus("idle");
    setError(undefined);
    setResult(undefined);
    setQuote(undefined);
    setQuoteError(undefined);
  }, []);

  return {
    pay,
    status,
    error,
    result,
    reset,
    quote,
    quoting,
    quoteError,
    fetchQuote,
    recovered,
  };
};
