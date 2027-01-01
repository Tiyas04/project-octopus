import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@clerk/clerk-expo";
import {
  createDayspaceClient,
  type DayspaceClient,
  type DayspaceSnapshot,
  type ProviderStatusDTO,
} from "@dayspace/shared";
import { APP_ENV } from "@/lib/env";

interface AppDataContextValue {
  client: DayspaceClient;
  snapshot: DayspaceSnapshot | null;
  providers: ProviderStatusDTO[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  statusMessage: string | null;
  notify: (msg: string) => void;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const { isSignedIn, getToken } = useAuth();
  const [snapshot, setSnapshot] = useState<DayspaceSnapshot | null>(null);
  const [providers, setProviders] = useState<ProviderStatusDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const client = useMemo(
    () =>
      createDayspaceClient({
        baseUrl: APP_ENV.apiUrl,
        getToken: () => getToken(),
      }),
    [getToken]
  );

  const notify = useCallback((msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  const refresh = useCallback(async () => {
    if (!isSignedIn) {
      setSnapshot(null);
      setProviders([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await client.getSnapshot();
      setSnapshot(data.snapshot);
      setProviders(data.providers);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reach DAYSPACE API");
    } finally {
      setLoading(false);
    }
  }, [client, isSignedIn]);

  useEffect(() => {
    if (isSignedIn) {
      void refresh();
    } else {
      setSnapshot(null);
      setProviders([]);
      setError(null);
    }
  }, [isSignedIn, refresh]);

  const value = useMemo(
    () => ({ client, snapshot, providers, loading, error, refresh, statusMessage, notify }),
    [client, snapshot, providers, loading, error, refresh, statusMessage, notify]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error("useAppData must be used inside AppDataProvider");
  return ctx;
}
