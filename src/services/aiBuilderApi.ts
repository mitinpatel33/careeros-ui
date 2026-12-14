import { api } from "./api";
import type { AiReview, AiTurn, PublishResult, SendPayload } from "../types/aiBuilder";

const unwrap = <T>(res: unknown): T => (res as { data: T }).data;

const saveBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
};

interface FileReply { blob: Blob; filename: string }

/** Assumes `api` uses fetchBaseQuery under the hood (same as paymentsApi: url/method/body/timeout). */
export const aiBuilderApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getAiSession: builder.query<AiTurn, void>({
      query: () => ({ url: "/ai-builder/session", method: "GET", timeout: 12000 }),
      transformResponse: (r: unknown) => unwrap<AiTurn>(r),
      keepUnusedDataFor: 0,
    }),
    startAi: builder.mutation<AiTurn, { mode: "fresh" | "continue" }>({
      query: (body) => ({ url: "/ai-builder/start", method: "POST", body, timeout: 15000 }),
      transformResponse: (r: unknown) => unwrap<AiTurn>(r),
    }),
    sendAi: builder.mutation<AiTurn, SendPayload>({
      query: (body) => ({ url: "/ai-builder/message", method: "POST", body, timeout: 15000 }),
      transformResponse: (r: unknown) => unwrap<AiTurn>(r),
    }),
    getAiReview: builder.query<{ review: AiReview }, void>({
      query: () => ({ url: "/ai-builder/review", method: "GET", timeout: 12000 }),
      transformResponse: (r: unknown) => unwrap<{ review: AiReview }>(r),
      keepUnusedDataFor: 0,
    }),
    getAiResumeData: builder.query<Record<string, unknown>, void>({
      query: () => ({ url: "/ai-builder/resume-data", method: "GET", timeout: 12000 }),
      transformResponse: (r: unknown) => unwrap<Record<string, unknown>>(r),
      keepUnusedDataFor: 0,
    }),
    saveAiTemplate: builder.mutation<{ templateId: string }, { templateId: string }>({
      query: (body) => ({ url: "/ai-builder/template", method: "PUT", body, timeout: 12000 }),
      transformResponse: (r: unknown) => unwrap<{ templateId: string }>(r),
    }),
    publishAi: builder.mutation<PublishResult, { slug: string }>({
      query: (body) => ({ url: "/ai-builder/publish", method: "POST", body, timeout: 15000 }),
      // existing publishProfile replies { success, message, url, data } (not wrapped in data)
      transformResponse: (r: unknown) => r as PublishResult,
    }),
    /** assumed route of your existing checkSlug controller: GET /candidate/profile/check-slug?slug= */
    checkAiSlug: builder.query<{ available: boolean }, string>({
      query: (slug) => ({ url: `/candidate/profile/check-slug?slug=${encodeURIComponent(slug)}`, method: "GET", timeout: 8000 }),
      keepUnusedDataFor: 0,
    }),
    /** downloads the file inside queryFn, so the Blob never enters the Redux store */
    exportAiResume: builder.mutation<{ filename: string }, "pdf" | "docx">({
      queryFn: async (format, _api, _extra, baseQuery) => {
        const r = await baseQuery({
          url: `/ai-builder/export/${format}`,
          method: "GET",
          timeout: 30000,
          responseHandler: async (res: Response) => {
            if (!res.ok) return res.json().catch(() => null);
            const cd = res.headers.get("content-disposition") ?? "";
            const filename = /filename="?([^";]+)"?/.exec(cd)?.[1] ?? `resume.${format}`;
            return { blob: await res.blob(), filename } satisfies FileReply;
          },
        });
        if (r.error) return { error: r.error };
        const file = r.data as FileReply;
        saveBlob(file.blob, file.filename);
        return { data: { filename: file.filename } };
      },
    }),
  }),
});

export const {
  useLazyGetAiSessionQuery,
  useStartAiMutation,
  useSendAiMutation,
  useLazyGetAiReviewQuery,
  useLazyGetAiResumeDataQuery,
  useSaveAiTemplateMutation,
  usePublishAiMutation,
  useLazyCheckAiSlugQuery,
  useExportAiResumeMutation,
  useGetAiSessionQuery,
} = aiBuilderApi;
