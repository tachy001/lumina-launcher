import { AnimatePresence, motion } from "framer-motion";
import React, {
  createContext,
  useCallback,
  useContext,
  useState,
} from "react";
import { LuCheck, LuInfo, LuTriangleAlert, LuX } from "react-icons/lu";
import { IconButton } from "@/ui";
import { M3_SPRING_SPATIAL } from "@/ui/motion";

export interface ToastOptions {
  id?: string | number;
  title?: React.ReactNode;
  description?: React.ReactNode;
  status?: "info" | "success" | "warning" | "error";
  duration?: number | null;
  isClosable?: boolean;
}

interface ToastItem extends ToastOptions {
  id: string;
}

interface ToastContextType {
  toast: (options: ToastOptions) => string;
  closeAll: () => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

const STATUS_STYLE: Record<
  NonNullable<ToastOptions["status"]>,
  { bg: string; fg: string; icon: React.ReactNode }
> = {
  info: {
    bg: "var(--md-sys-color-inverse-surface, #2f3036)",
    fg: "var(--md-sys-color-inverse-on-surface, #f2f0f7)",
    icon: <LuInfo size={16} />,
  },
  success: {
    bg: "#14532d",
    fg: "#f0fdf4",
    icon: <LuCheck size={16} />,
  },
  warning: {
    bg: "#78350f",
    fg: "#fffbeb",
    icon: <LuTriangleAlert size={16} />,
  },
  error: {
    bg: "var(--md-sys-color-error)",
    fg: "var(--md-sys-color-on-error)",
    icon: <LuTriangleAlert size={16} />,
  },
};

export const ToastContextProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (options: ToastOptions) => {
      const id = String(options.id ?? `${Date.now()}-${Math.random()}`);
      setItems((prev) => [...prev.slice(-3), { ...options, id }]);
      const duration = options.duration === undefined ? 3600 : options.duration;
      if (duration !== null && duration > 0) {
        window.setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss]
  );

  const closeAll = useCallback(() => {
    setItems([]);
  }, []);

  return (
    <ToastContext.Provider value={{ toast, closeAll }}>
      {children}
      <AnimatePresence mode="popLayout">
        {items.length > 0 && (
          <div
            style={{
              position: "fixed",
              bottom: 20,
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 1400,
              display: "flex",
              flexDirection: "column",
              gap: 8,
              maxWidth: 440,
              width: "calc(100vw - 32px)",
              pointerEvents: "none",
            }}
          >
            {items.map((item) => {
              const theme = STATUS_STYLE[item.status ?? "info"];
              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 18, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.94 }}
                  transition={M3_SPRING_SPATIAL}
                  style={{
                    pointerEvents: "auto",
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 10,
                    padding: "11px 14px",
                    borderRadius: "var(--md-sys-shape-corner-medium)",
                    backgroundColor: theme.bg,
                    color: theme.fg,
                    boxShadow: "var(--md-sys-elevation-level3)",
                  }}
                >
                  <span style={{ marginTop: 2, flexShrink: 0 }}>{theme.icon}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    {item.title && (
                      <div style={{ fontSize: 13.5, fontWeight: 600 }}>
                        {item.title}
                      </div>
                    )}
                    {item.description && (
                      <div style={{ fontSize: 12.5, opacity: 0.9, marginTop: 2 }}>
                        {item.description}
                      </div>
                    )}
                  </div>
                  <IconButton
                    size="sm"
                    icon={<LuX />}
                    label="Dismiss"
                    onClick={() => dismiss(item.id)}
                    style={{ color: theme.fg }}
                  />
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastContextProvider");
  }
  return ctx.toast;
};

export const useToastControls = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToastControls must be used within ToastContextProvider");
  }
  return ctx;
};
