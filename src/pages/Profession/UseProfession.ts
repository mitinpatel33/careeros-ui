import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import type { ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";
import {
  buildSteps,
  getProfession,
  PROFESSION_STORAGE_KEY,
  sanitizeSelection,
  type ProfessionId,
} from "./ProfessionConfig";
import {
  profileApi,
  useGetProfessionQuery,
  useSaveProfessionMutation,
  type ProfessionSetup,
} from "../../services/candidateprofileApi";

const scopeOf = (u: any): string =>
  String(u?.id ?? u?.userId ?? u?._id ?? u?.email ?? "anon");

const currentScope = (): string => {
  try {
    return scopeOf(JSON.parse(localStorage.getItem("user") || "{}"));
  } catch {
    return "anon";
  }
};

const keyFor = (scope: string) => `${PROFESSION_STORAGE_KEY}:${scope}`;

const readCache = (scope = currentScope()): ProfessionSetup | null => {
  try {
    const raw = localStorage.getItem(keyFor(scope));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const profession = typeof parsed === "string" ? parsed : parsed?.profession;
    if (!getProfession(profession)) return null;
    return {
      profession,
      selectedSteps: Array.isArray(parsed?.selectedSteps)
        ? parsed.selectedSteps
        : null,
    };
  } catch {
    try {
      const v = localStorage.getItem(keyFor(scope));
      return getProfession(v) ? { profession: v, selectedSteps: null } : null;
    } catch {
      return null;
    }
  }
};

const writeCache = (setup: ProfessionSetup, scope = currentScope()) => {
  try {
    localStorage.setItem(keyFor(scope), JSON.stringify(setup));
  } catch {
    /* storage unavailable - ignore */
  }
};

export const syncProfessionFromUser = (userData: any): boolean => {
  const scope = scopeOf(userData);
  if (getProfession(userData?.profession)) {
    writeCache(
      {
        profession: userData.profession,
        selectedSteps: Array.isArray(userData.selectedSteps)
          ? userData.selectedSteps
          : null,
      },
      scope,
    );
  }
  return Boolean(getProfession(readCache(scope)?.profession));
};

export const useProfession = () => {
  const dispatch = useDispatch<ThunkDispatch<any, any, UnknownAction>>();
  const { data, isLoading, isError } = useGetProfessionQuery();
  const [saveMutation, { isLoading: isSaving }] = useSaveProfessionMutation();
  const [cached] = useState(() => readCache());

  const setup = data ?? cached;
  const profession = (getProfession(setup?.profession)?.id ??
    null) as ProfessionId | null;
  const selectedSteps = setup?.selectedSteps ?? null;

  useEffect(() => {
    if (data?.profession) writeCache(data);
  }, [data]);

  const steps = useMemo(
    () => buildSteps(profession, selectedSteps),
    [profession, selectedSteps],
  );

  const saveSelection = useCallback(
    async (id: ProfessionId, chosen: readonly string[]) => {
      const payload = {
        profession: id,
        selectedSteps: sanitizeSelection(id, chosen),
      };
      const saved = await saveMutation(payload).unwrap();
      writeCache(payload);
      dispatch(
        profileApi.util.updateQueryData(
          "getProfession",
          undefined,
          () => payload,
        ),
      );
      return saved;
    },
    [dispatch, saveMutation],
  );

  return {
    profession,
    selectedSteps,
    steps,
    isLoading: isLoading && !cached,
    isError: isError && !cached,
    isSaving,
    saveSelection,
  };
};
