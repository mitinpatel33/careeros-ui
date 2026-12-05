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

/* eslint-disable @typescript-eslint/no-explicit-any */
const loadCheckout = () =>
  new Promise<void>((resolve, reject) => {
    if ((window as any).Razorpay) return resolve();
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.onload = () => resolve();
    s.onerror = () => {
      s.remove();
      reject(new Error("load"));
    };
    document.body.appendChild(s);
  });

const messageOf = (e: unknown, fallback: string) =>
  (e as { data?: { message?: string } })?.data?.message ?? fallback;

export const useRazorpay = (user: {
  name: string;
  email: string;
  phone?: string;
}) => {
  const [status, setStatus] = useState<PayStatus>("idle");
  const [error, setError] = useState<string>();
  const [result, setResult] = useState<VerifyResponse>();
  const lock = useRef(false);
  const [createOrder] = useCreateOrderMutation();
  const [verifyPayment] = useVerifyPaymentMutation();
  const [checkPayment] = useCheckPaymentMutation();

  const finish = (next: PayStatus, message?: string) => {
    lock.current = false;
    setError(message);
    setStatus(next);
  };

  /** Verify, then ask the server a few more times before showing "pending". */
  const confirm = async (response: RazorpaySuccess) => {
    setStatus("verifying");
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        const r =
          attempt === 0
            ? await verifyPayment(response).unwrap()
            : await checkPayment(response.razorpay_order_id).unwrap();
        if (r.state === "paid") {
          setResult(r);
          return finish("success");
        }
      } catch (e) {
        const code = (e as { data?: { code?: string } })?.data?.code;
        if (code === "PAYMENT_FAILED" || code === "SIGNATURE_MISMATCH") {
          return finish("failed", messageOf(e, "Payment verification failed"));
        }
      }
      await new Promise((r) => setTimeout(r, 3000));
    }
    finish("pending", PENDING_TEXT);
  };

  const pay = async (planId: PlanId, billing: Billing) => {
    if (lock.current) return; // ignore double clicks
    lock.current = true;
    setError(undefined);
    setStatus("creating");
    try {
      await loadCheckout();
      const order = await createOrder({ planId, billing }).unwrap();
      let lastFailure: string | undefined;
      let paid = false;
      const checkout = new (window as any).Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: "Career OS",
        description: order.description,
        prefill: { name: user.name, email: user.email, contact: user.phone },
        handler: (response: RazorpaySuccess) => {
          paid = true;
          void confirm(response);
        },
        modal: {
          ondismiss: () => {
            if (paid) return;
            // A closed window does not prove nothing was debited: ask the server once.
            setStatus("verifying");
            checkPayment(order.orderId)
              .unwrap()
              .then((r) => {
                if (r.state === "paid") {
                  setResult(r);
                  finish("success");
                } else if (lastFailure) finish("failed", lastFailure);
                else finish("cancelled");
              })
              .catch(() => finish("pending", PENDING_TEXT));
          },
        },
      });
      // Checkout stays open so the user can retry; remember why it failed.
      checkout.on("payment.failed", (r: any) => {
        lastFailure = r?.error?.description;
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
    setStatus("idle");
    setError(undefined);
    setResult(undefined);
  }, []);

  return { pay, status, error, result, reset };
};
