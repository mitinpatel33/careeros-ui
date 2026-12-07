import type { Billing, PlanId } from "../types/plans";
import { api } from "./api";

export interface OrderResponse {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
  description?: string;
  plan?: PlanId;
  billing?: Billing;
}

export interface RazorpaySuccess {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface VerifyResponse {
  state: "paid" | "pending" | "failed" | "refunded";
  plan?: PlanId;
  billing?: Billing;
  expiresAt?: string;
  subscription?: MySubscription;
}

export interface MySubscription {
  plan: PlanId;
  billing?: Billing;
  status: "active" | "expired";
  expiresAt?: string;
}

export interface PaymentRecord {
  orderId: string;
  paymentId?: string;
  plan: PlanId;
  billing: Billing;
  amount: number;
  status: "paid" | "failed" | "refunded";
  paidAt?: string;
  createdAt: string;
}

export interface MyPaymentsResponse {
  subscription: MySubscription;
  payments: PaymentRecord[];
}

type BackendPaymentPayload = {
  state?: "paid" | "pending" | "failed" | "refunded";
  status?: "paid" | "pending" | "failed" | "refunded";
  plan?: PlanId;
  billing?: Billing;
  expiresAt?: string;
  subscription?: MySubscription;
};

// Every endpoint returns { success, code, message, data }
const unwrapData = <T>(res: unknown): T => (res as { data: T }).data;

const toVerifyResponse = (res: unknown): VerifyResponse => {
  const payload = unwrapData<BackendPaymentPayload>(res);
  const sub = payload.subscription;
  return {
    state: payload.state ?? payload.status ?? "pending",
    plan: payload.plan ?? sub?.plan,
    billing: payload.billing ?? sub?.billing,
    expiresAt: payload.expiresAt ?? sub?.expiresAt,
    subscription: sub,
  };
};

export const paymentsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    createOrder: builder.mutation<
      OrderResponse,
      { planId: PlanId; billing: Billing }
    >({
      query: (body) => ({
        url: "/payments/order",
        method: "POST",
        body,
        timeout: 12000,
      }),
      transformResponse: (res: unknown) => unwrapData<OrderResponse>(res),
    }),
    verifyPayment: builder.mutation<VerifyResponse, RazorpaySuccess>({
      query: (body) => ({
        url: "/payments/verify",
        method: "POST",
        body,
        timeout: 12000,
      }),
      transformResponse: toVerifyResponse,
      invalidatesTags: ["Subscription"],
    }),
    checkPayment: builder.mutation<VerifyResponse, string>({
      query: (orderId) => ({
        url: `/payments/status/${orderId}`,
        method: "GET",
        timeout: 10000,
      }),
      transformResponse: toVerifyResponse,
      invalidatesTags: ["Subscription"],
    }),
    getMySubscription: builder.query<MyPaymentsResponse, void>({
      query: () => ({ url: "/payments/me", method: "GET", timeout: 10000 }),
      transformResponse: (res: unknown) => unwrapData<MyPaymentsResponse>(res),
      providesTags: ["Subscription"],
    }),
  }),
});

export const {
  useCreateOrderMutation,
  useVerifyPaymentMutation,
  useCheckPaymentMutation,
  useGetMySubscriptionQuery,
} = paymentsApi;
