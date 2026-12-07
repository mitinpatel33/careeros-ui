// hooks/usePayment.ts
import { useCallback, useRef, useState } from "react";
import {
  useCheckPaymentMutation,
  useCreateOrderMutation,
  useVerifyPaymentMutation,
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
const PENDING_TEXT =
  "We have not confirmed your payment yet. If money was debited, please do not pay again. Check your plan again in a few minutes.";

const RETRY_DELAYS_MS = [1000, 1500, 2000];

/* eslint-disable @typescript-eslint/no-explicit-any */
let scriptPromise: Promise<void> | null = null;

const loadCheckout = () => {
  if ((window as any).Razorpay) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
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
  (e as { data?: { message?: string }; error?: string })?.data?.message ??
  (e as { error?: string })?.error ??
  fallback;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const useRazorpay = (user: {
  name: string;
  email: string;
  phone?: string;
}) => {
  const [status, setStatus] = useState<PayStatus>("idle");
  const [error, setError] = useState<string>();
  const [result, setResult] = useState<VerifyResponse>();

  const lock = useRef(false);
  const settled = useRef(false);

  const [createOrder] = useCreateOrderMutation();
  const [verifyPayment] = useVerifyPaymentMutation();
  const [checkPayment] = useCheckPaymentMutation();

  const finish = useCallback((next: PayStatus, message?: string) => {
    lock.current = false;
    setError(message);
    setStatus(next);
  }, []);

  /** Verify first, then re-check status with short backoff before showing pending. */
  const confirm = async (response: RazorpaySuccess) => {
    if (settled.current) return;
    setStatus("verifying");

    const maxAttempts = RETRY_DELAYS_MS.length + 1;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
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
          return finish("failed", "Payment failed. Please try again.");
        }
      } catch (e) {
        const code = (e as { data?: { code?: string } })?.data?.code;
        if (
          code === "PAYMENT_FAILED" ||
          code === "INVALID_SIGNATURE" ||
          code === "SIGNATURE_MISMATCH"
        ) {
          settled.current = true;
          return finish("failed", messageOf(e, "Payment verification failed"));
        }
      }

      if (attempt < RETRY_DELAYS_MS.length) {
        await sleep(RETRY_DELAYS_MS[attempt]);
      }
    }

    if (!settled.current) {
      settled.current = true;
      finish("pending", PENDING_TEXT);
    }
  };

  const pay = async (planId: PlanId, billing: Billing) => {
    if (lock.current) return;
    lock.current = true;
    settled.current = false;
    setError(undefined);
    setResult(undefined);
    setStatus("creating");

    try {
      const [order] = await Promise.all([
        createOrder({ planId, billing }).unwrap(),
        loadCheckout(),
      ]);

      let lastFailure: string | undefined;

      const checkout = new (window as any).Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: "Career OS",
        description:
          order.description || `${planId.toUpperCase()} (${billing})`,
        prefill: {
          name: user.name,
          email: user.email,
          contact: user.phone,
        },
        handler: (response: RazorpaySuccess) => {
          void confirm(response);
        },
        modal: {
          ondismiss: () => {
            if (settled.current) return;
            setStatus("verifying");
            checkPayment(order.orderId)
              .unwrap()
              .then((r) => {
                if (settled.current) return;
                if (r.state === "paid") {
                  settled.current = true;
                  setResult(r);
                  finish("success");
                } else if (lastFailure) {
                  settled.current = true;
                  finish("failed", lastFailure);
                } else {
                  settled.current = true;
                  finish("cancelled");
                }
              })
              .catch(() => {
                if (!settled.current) {
                  settled.current = true;
                  finish("pending", PENDING_TEXT);
                }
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
    setStatus("idle");
    setError(undefined);
    setResult(undefined);
  }, []);

  return { pay, status, error, result, reset };
};
