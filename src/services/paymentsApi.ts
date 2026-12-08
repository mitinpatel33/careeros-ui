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
export interface MySubscription {
  plan: PlanId;
  billing?: Billing;
  status: "active" | "expired";
  expiresAt?: string;
}
export interface VerifyResponse {
  state: "paid" | "pending" | "failed" | "refunded";
  plan?: PlanId;
  billing?: Billing;
  expiresAt?: string;
  subscription?: MySubscription;
}
/** All money values here are in RUPEES (converted from the server's paise). */
export interface Quote {
  planId: PlanId;
  billing: Billing;
  kind: "new" | "renew" | "upgrade";
  base: number;
  credit: number;
  total: number;
  currentPlan: PlanId;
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

type Payload = {
  state?: VerifyResponse["state"];
  status?: VerifyResponse["state"];
  plan?: PlanId;
  billing?: Billing;
  expiresAt?: string;
  subscription?: MySubscription;
};

const unwrapData = <T>(res: unknown): T => (res as { data: T }).data;

const toVerifyResponse = (res: unknown): VerifyResponse => {
  const p = unwrapData<Payload>(res);
  const sub = p.subscription;
  return {
    state: p.state ?? p.status ?? "pending",
    plan: p.plan ?? sub?.plan,
    billing: p.billing ?? sub?.billing,
    expiresAt: p.expiresAt ?? sub?.expiresAt,
    subscription: sub,
  };
};

export const paymentsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    quote: builder.mutation<Quote, { planId: PlanId; billing: Billing }>({
      query: (body) => ({
        url: "/payments/quote",
        method: "POST",
        body,
        timeout: 10000,
      }),
      transformResponse: (res: unknown): Quote => {
        const q = unwrapData<{
          planId: PlanId;
          billing: Billing;
          kind: Quote["kind"];
          baseAmount: number;
          creditAmount: number;
          amount: number;
          currentPlan: PlanId;
          expiresAt?: string;
        }>(res);
        return {
          planId: q.planId,
          billing: q.billing,
          kind: q.kind,
          base: q.baseAmount / 100,
          credit: q.creditAmount / 100,
          total: q.amount / 100,
          currentPlan: q.currentPlan,
          expiresAt: q.expiresAt,
        };
      },
    }),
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
        timeout: 15000,
      }),
      transformResponse: toVerifyResponse,
      invalidatesTags: ["Subscription"],
    }),
    checkPayment: builder.mutation<VerifyResponse, string>({
      query: (orderId) => ({
        url: `/payments/status/${orderId}`,
        method: "GET",
        timeout: 12000,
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
  useQuoteMutation,
  useCreateOrderMutation,
  useVerifyPaymentMutation,
  useCheckPaymentMutation,
  useGetMySubscriptionQuery,
} = paymentsApi;
