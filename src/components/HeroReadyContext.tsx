"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";

type HeroReadyCtx = { ready: boolean; signal: () => void };

const Ctx = createContext<HeroReadyCtx | null>(null);

export function HeroReadyProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const signal = useCallback(() => setReady(true), []);
  return <Ctx.Provider value={{ ready, signal }}>{children}</Ctx.Provider>;
}

export function useHeroReady() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useHeroReady must be used inside <HeroReadyProvider>");
  return ctx;
}
