import { useEffect, useState } from "react";
import config, { componentKey, previousComponentKey, legacyComponentKey } from "../config";
import { getInitialData } from "../config/initial-data";
import { resolveAllData } from "@/core";
import type { Metadata } from "@/core";
import type { Components, UserData } from "../config/types";
import type { RootProps } from "../config/root";

const isBrowser = typeof window !== "undefined";

export const useDemoData = ({
  path,
  isEdit,
  metadata = {},
  savedData,
}: {
  path: string;
  isEdit: boolean;
  metadata?: Metadata;
  savedData?: Partial<UserData> | null;
}) => {
  const key = `puck-demo:${componentKey}:${path}`;
  const previousKey = `puck-demo:${previousComponentKey}:${path}`;
  const legacyKey = `puck-demo:${legacyComponentKey}:${path}`;

  const [data] = useState<Partial<UserData>>(() => {
    if (isBrowser) {
      try {
        const currentDraft = localStorage.getItem(key);
        if (currentDraft) return JSON.parse(currentDraft) as Partial<UserData>;
        const previousDraft = localStorage.getItem(previousKey);
        if (previousDraft) {
          localStorage.setItem(key, previousDraft);
          return JSON.parse(previousDraft) as Partial<UserData>;
        }
        const legacyDraft = localStorage.getItem(legacyKey);
        if (legacyDraft) {
          localStorage.setItem(key, legacyDraft);
          return JSON.parse(legacyDraft) as Partial<UserData>;
        }
      } catch (error) {
        console.warn("Unable to read the local page draft:", error);
      }
    }
    if (savedData) return savedData;
    return getInitialData(path);
  });

  const [resolvedData, setResolvedData] = useState<Partial<UserData>>(data);

  useEffect(() => {
    if (data && !isEdit) {
      resolveAllData<Components, RootProps>(data, config, metadata).then(setResolvedData);
    }
  }, [data, isEdit, metadata]);

  useEffect(() => {
    if (!isEdit) {
      const title = data?.root?.props?.title || data?.root?.title;
      document.title = title || "";
    }
  }, [data, isEdit]);

  return { data, resolvedData, key };
};
