"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Trade } from "@/lib/types";
import { TradeDrawer } from "./TradeDrawer";
import { CheckCircle2, XCircle } from "lucide-react";

/* ---------- data version (refetch signal after mutations) ---------- */

const DataContext = createContext<{ version: number; bump: () => void }>({
  version: 0,
  bump: () => {},
});

export const useDataVersion = () => useContext(DataContext);

/* ---------- toasts ---------- */

interface Toast {
  id: number;
  kind: "success" | "error";
  message: string;
}

const ToastContext = createContext<(kind: Toast["kind"], message: string) => void>(() => {});

export const useToast = () => useContext(ToastContext);

/* ---------- global trade drawer ---------- */

interface DrawerState {
  open: boolean;
  trade: Trade | null;
  focusExit: boolean;
}

const DrawerContext = createContext<{
  openNew: () => void;
  openEdit: (trade: Trade) => void;
  openClose: (trade: Trade) => void;
}>({ openNew: () => {}, openEdit: () => {}, openClose: () => {} });

export const useDrawer = () => useContext(DrawerContext);

export function Providers({ children }: { children: React.ReactNode }) {
  const [version, setVersion] = useState(0);
  const bump = useCallback(() => setVersion((v) => v + 1), []);

  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);
  const pushToast = useCallback((kind: Toast["kind"], message: string) => {
    toastId.current += 1;
    const id = toastId.current;
    setToasts((t) => [...t, { id, kind, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  const [drawer, setDrawer] = useState<DrawerState>({ open: false, trade: null, focusExit: false });
  const drawerApi = useMemo(
    () => ({
      openNew: () => setDrawer({ open: true, trade: null, focusExit: false }),
      openEdit: (trade: Trade) => setDrawer({ open: true, trade, focusExit: false }),
      openClose: (trade: Trade) => setDrawer({ open: true, trade, focusExit: true }),
    }),
    [],
  );

  const dataValue = useMemo(() => ({ version, bump }), [version, bump]);

  return (
    <DataContext.Provider value={dataValue}>
      <ToastContext.Provider value={pushToast}>
        <DrawerContext.Provider value={drawerApi}>
          {children}
          {drawer.open && (
            <TradeDrawer
              trade={drawer.trade}
              focusExit={drawer.focusExit}
              onClose={() => setDrawer({ open: false, trade: null, focusExit: false })}
            />
          )}
          <div className="pointer-events-none fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 flex-col gap-2 md:bottom-6">
            {toasts.map((t) => (
              <div
                key={t.id}
                role="status"
                className="toast-in pointer-events-auto flex items-center gap-2 rounded-xl border border-line bg-surface-2 px-4 py-2.5 text-sm shadow-xl"
              >
                {t.kind === "success" ? (
                  <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden />
                ) : (
                  <XCircle className="h-4 w-4 text-loss" aria-hidden />
                )}
                <span>{t.message}</span>
              </div>
            ))}
          </div>
        </DrawerContext.Provider>
      </ToastContext.Provider>
    </DataContext.Provider>
  );
}
