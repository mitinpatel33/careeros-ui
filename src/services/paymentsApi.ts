import type { Billing, PlanId } from "../types/plans";
import { api } from "./api";

export interface OrderResponse {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
  description: string;
}
export interface RazorpaySuccess {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}
export interface VerifyResponse {
  state: "paid" | "pending";
  plan?: PlanId;
  billing?: Billing;
  expiresAt?: string;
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

// Every endpoint returns { success, code, message, data }
const data = <T>(res: unknown) => (res as { data: T }).data;

export const paymentsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    createOrder: builder.mutation<
      OrderResponse,
      { planId: PlanId; billing: Billing }
    >({
      query: (body) => ({ url: "/payments/order", method: "POST", body }),
      transformResponse: (res: unknown) => data<OrderResponse>(res),
    }),
    verifyPayment: builder.mutation<VerifyResponse, RazorpaySuccess>({
      query: (body) => ({ url: "/payments/verify", method: "POST", body }),
      transformResponse: (res: unknown) => data<VerifyResponse>(res),
      invalidatesTags: ["Subscription"],
    }),
    checkPayment: builder.mutation<VerifyResponse, string>({
      query: (orderId) => ({
        url: `/payments/status/${orderId}`,
        method: "GET",
      }),
      transformResponse: (res: unknown) => data<VerifyResponse>(res),
      invalidatesTags: ["Subscription"],
    }),
    getMySubscription: builder.query<MyPaymentsResponse, void>({
      query: () => ({ url: "/payments/me", method: "GET" }),
      transformResponse: (res: unknown) => data<MyPaymentsResponse>(res),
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
