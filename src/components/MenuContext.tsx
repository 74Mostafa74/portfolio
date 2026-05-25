"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
//Menu context to share the menu state and funcationality
type MenuCtx = {
  isOpen: boolean;
  isVisible: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  setVisible: (v: boolean) => void;
};

const Ctx = createContext<MenuCtx | null>(null);

export function MenuProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const [isVisible, setVisible] = useState(false);
  const open = useCallback(() => {
    setOpen(true);
    setVisible(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);
  const toggle = useCallback(() => {
    setOpen((v) => {
      if (!v) setVisible(true);
      return !v;
    });
  }, []);
  return (
    <Ctx.Provider value={{ isOpen, isVisible, open, close, toggle, setVisible }}>
      {children}
    </Ctx.Provider>
  );
}

export function useMenu() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useMenu must be used inside <MenuProvider>");
  return ctx;
}
