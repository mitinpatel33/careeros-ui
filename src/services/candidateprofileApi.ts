import { api } from "./api";

export interface ImportResumeResponse {
  success: boolean;
  message: string;
  jobId?: string;
  data?: Record<string, unknown>;
}

export interface ImportJobStatus {
  success: boolean;
  status: "processing" | "completed" | "failed";
  data?: Record<string, unknown>;
  error?: string;
}

export interface PublishStatus {
  profileSlug: string | null;
  publishedUrl: string | null;
  isPublished: boolean;
  publishedAt: string | null;
}

export interface ProfessionSetup {
  profession: string | null;
  /** null => user never chose (legacy profile) */
  selectedSteps: string[] | null;
}

export interface SaveProfessionBody {
  profession: string;
  selectedSteps: string[];
}

const EMPTY_PROFESSION: ProfessionSetup = {
  profession: null,
  selectedSteps: null,
};

const enhancedApi = api.enhanceEndpoints({
  addTagTypes: ["Profession"],
});

export const profileApi = enhancedApi.injectEndpoints({
  endpoints: (builder) => ({
    getProfile: builder.query<any, string>({
      query: (section) => ({
        url: `/candidate/profile/${section}`,
        method: "GET",
      }),
      providesTags: ["Candidate"],
    }),

    updateProfile: builder.mutation<any, { section: string; data: any }>({
      query: ({ section, data }) => ({
        url: `/candidate/profile/${section}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Candidate"],
    }),

    getCompletion: builder.query<any, void>({
      query: () => ({
        url: "/candidate/profile/completion",
        method: "GET",
      }),
      providesTags: ["Candidate"],
    }),

    saveProfileCollection: builder.mutation<
      any,
      {
        section: string;
        data: any;
        id?: string;
      }
    >({
      query: ({ section, data, id }) => ({
        url: id
          ? `/candidate/profile/${section}/${id}`
          : `/candidate/profile/${section}`,

        method: id ? "PUT" : "POST",

        body: data,
      }),

      invalidatesTags: ["Candidate"],
    }),

    getProfileCollection: builder.query<any[], string>({
      query: (section) => ({
        url: `/candidate/profile/${section}`,
        method: "GET",
      }),

      providesTags: ["Candidate"],
    }),

    deleteProfileSection: builder.mutation<any, string>({
      query: (section) => ({
        url: `/candidate/profile/${section}`,
        method: "DELETE",
      }),

      invalidatesTags: ["Candidate"],
    }),

    deleteProfileCollection: builder.mutation<
      any,
      {
        section: string;
        id: string;
      }
    >({
      query: ({ section, id }) => ({
        url: `/candidate/profile/${section}/${id}`,
        method: "DELETE",
      }),

      invalidatesTags: ["Candidate"],
    }),

    checkSlug: builder.query<{ available: boolean }, string>({
      query: (slug) => `/candidate/profile/check-slug?slug=${slug}`,
    }),

    publishProfile: builder.mutation<{ url: string }, { slug: string }>({
      query: ({ slug }) => ({
        url: "/candidate/profile/publish",
        method: "POST",
        body: { slug },
      }),
      invalidatesTags: ["Candidate"],
    }),

    getProfileSections: builder.query<{ success: boolean; data: any }, void>({
      query: () => ({
        url: `/candidate/profile/sections`,
        method: "GET",
      }),
      providesTags: ["Candidate"],
    }),

    // Add these endpoints to your existing candidateProfileApi slice
    getPublishedUrl: builder.query<
      {
        data: {
          profileSlug: string;
          publishedUrl: string;
          isPublished: boolean;
        };
      },
      void
    >({
      query: () => "/candidate/profile/published-url",
      providesTags: ["Candidate"],
    }),

    unpublishProfile: builder.mutation<{ success: boolean }, void>({
      query: () => ({
        url: "/candidate/profile/unpublish",
        method: "POST",
      }),
      invalidatesTags: ["Candidate"],
    }),

    importResume: builder.mutation<ImportResumeResponse, File>({
      query: (file) => {
        const formData = new FormData();
        formData.append("file", file); // Matched with backend multer field 'file'
        return {
          url: "/candidate/profile/import-resume",
          method: "POST",
          body: formData,
        };
      },
    }),

    bulkSaveProfile: builder.mutation<
      { success: boolean; message: string },
      Record<string, unknown>
    >({
      query: (data) => ({
        url: "/candidate/profile/bulk-save",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Candidate"], // Invalidate tags so UI automatically refetches fresh profile details
    }),

    // public live resume (no login)
    getPublicResume: builder.query<Record<string, any>, string>({
      query: (slug) => `/public/resume/${encodeURIComponent(slug)}`,
      transformResponse: (res: { data: Record<string, any> }) => res.data,
    }),

    getProfession: builder.query<ProfessionSetup, void>({
      query: () => "/candidate/profile/profession",
      transformResponse: (res: { data?: ProfessionSetup }) =>
        res?.data ?? EMPTY_PROFESSION,
      providesTags: ["Profession"],
    }),

    saveProfession: builder.mutation<ProfessionSetup, SaveProfessionBody>({
      query: (body) => ({
        url: "/candidate/profile/profession",
        method: "PUT",
        body,
      }),
      transformResponse: (res: { data?: ProfessionSetup }) =>
        res?.data ?? EMPTY_PROFESSION,
      invalidatesTags: ["Profession", "Candidate"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetProfileQuery,
  useUpdateProfileMutation,
  useSaveProfileCollectionMutation,
  useGetCompletionQuery,
  useGetProfileCollectionQuery,
  useDeleteProfileCollectionMutation,
  useDeleteProfileSectionMutation,
  useCheckSlugQuery,
  usePublishProfileMutation,
  useLazyGetProfileSectionsQuery,
  useImportResumeMutation,
  useBulkSaveProfileMutation,
  useGetPublishedUrlQuery,
  useUnpublishProfileMutation,
  useGetProfessionQuery,
  useSaveProfessionMutation,
  useGetPublicResumeQuery,
} = profileApi;
