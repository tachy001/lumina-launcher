import { AnimatePresence, motion } from "framer-motion";
import React, { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LuX } from "react-icons/lu";
import { M3_SPRING_FAST, M3_SPRING_SPATIAL } from "./motion";
import { Ripple, useRipple } from "./Ripple";

const cx = (...parts: Array<string | false | null | undefined>) =>
  parts.filter(Boolean).join(" ");

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "elevated" | "filled" | "outlined" | "glass";
  interactive?: boolean;
  padding?: number | string;
}

export const Card: React.FC<CardProps> = ({
  variant = "elevated",
  interactive = false,
  padding,
  className,
  style,
  children,
  onPointerDown,
  ...rest
}) => {
  const { waves, onPointerDown: triggerRipple } = useRipple();
  if (interactive) {
    return (
      <motion.div
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.99 }}
        transition={M3_SPRING_FAST}
        className={cx("m3-card", `m3-card--${variant}`, "m3-card--interactive", className)}
        style={{ padding, overflow: "hidden", ...style }}
        onPointerDown={(e) => {
          triggerRipple(e);
          onPointerDown?.(e);
        }}
        {...(rest as any)}
      >
        <Ripple waves={waves} />
        {children}
      </motion.div>
    );
  }
  return (
    <div
      className={cx("m3-card", `m3-card--${variant}`, className)}
      style={{ padding, ...style }}
      onPointerDown={onPointerDown}
      {...rest}
    >
      {children}
    </div>
  );
};

export const Surface = Card;

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "filled" | "tonal" | "outlined" | "text" | "elevated" | "danger";
  size?: "sm" | "md" | "lg";
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = "filled",
  size = "md",
  leftIcon,
  rightIcon,
  loading = false,
  fullWidth = false,
  disabled,
  className,
  style,
  children,
  type = "button",
  onPointerDown,
  ...rest
}) => {
  const { waves, onPointerDown: triggerRipple } = useRipple();
  return (
    <motion.button
      type={type}
      disabled={disabled || loading}
      whileTap={disabled || loading ? undefined : { scale: 0.97 }}
      transition={M3_SPRING_FAST}
      className={cx("m3-btn", `m3-btn--${variant}`, `m3-btn--${size}`, className)}
      style={{
        position: "relative",
        overflow: "hidden",
        width: fullWidth ? "100%" : undefined,
        ...style,
      }}
      onPointerDown={(e) => {
        if (!disabled && !loading) triggerRipple(e);
        onPointerDown?.(e);
      }}
      {...(rest as any)}
    >
      <Ripple waves={waves} />
      {loading ? <CircularProgress size={14} /> : leftIcon}
      {children}
      {rightIcon}
    </motion.button>
  );
};

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "standard" | "filled" | "tonal" | "outlined";
  size?: "sm" | "md" | "lg";
  icon: React.ReactNode;
  label: string;
}

export const IconButton: React.FC<IconButtonProps> = ({
  variant = "standard",
  size = "md",
  icon,
  label,
  className,
  style,
  type = "button",
  disabled,
  onPointerDown,
  ...rest
}) => {
  const { waves, onPointerDown: triggerRipple } = useRipple();
  return (
    <motion.button
      type={type}
      aria-label={label}
      title={label}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.92 }}
      transition={M3_SPRING_FAST}
      className={cx(
        "m3-icon-btn",
        `m3-icon-btn--${variant}`,
        `m3-icon-btn--${size}`,
        className
      )}
      style={{ position: "relative", overflow: "hidden", ...style }}
      onPointerDown={(e) => {
        if (!disabled) triggerRipple(e);
        onPointerDown?.(e);
      }}
      {...(rest as any)}
    >
      <Ripple waves={waves} />
      {icon}
    </motion.button>
  );
};

export interface ExtendedFabProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode;
  label: string;
  sublabel?: string;
}

export const ExtendedFab: React.FC<ExtendedFabProps> = ({
  icon,
  label,
  sublabel,
  className,
  style,
  type = "button",
  disabled,
  onPointerDown,
  ...rest
}) => {
  const { waves, onPointerDown: triggerRipple } = useRipple();
  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileHover={disabled ? undefined : { y: -2, scale: 1.015 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={M3_SPRING_SPATIAL}
      className={cx("m3-fab-extended", className)}
      style={{
        position: "relative",
        overflow: "hidden",
        boxShadow:
          "0 10px 28px -6px color-mix(in srgb, var(--md-sys-color-primary) 55%, transparent), var(--md-sys-elevation-level3)",
        ...style,
      }}
      onPointerDown={(e) => {
        if (!disabled) triggerRipple(e);
        onPointerDown?.(e);
      }}
      {...(rest as any)}
    >
      <Ripple waves={waves} />
      {icon && (
        <span style={{ display: "inline-flex", fontSize: 22 }}>{icon}</span>
      )}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", minWidth: 0 }}>
        <span style={{ fontSize: 16, fontWeight: 600, lineHeight: 1.2 }}>{label}</span>
        {sublabel && (
          <span
            className="ellipsis-text"
            style={{ fontSize: 12, opacity: 0.88, maxWidth: 160 }}
          >
            {sublabel}
          </span>
        )}
      </div>
    </motion.button>
  );
};

export interface TextFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  helperText?: string;
  errorText?: string;
  leadingIcon?: React.ReactNode;
  trailing?: React.ReactNode;
}

export const TextField: React.FC<TextFieldProps> = ({
  label,
  helperText,
  errorText,
  leadingIcon,
  trailing,
  className,
  style,
  ...rest
}) => (
  <div className={cx("m3-field-wrap", className)} style={style}>
    {label && <label className="m3-field-label">{label}</label>}
    <div
      className="m3-input-box"
      style={
        errorText
          ? { borderColor: "var(--md-sys-color-error)" }
          : undefined
      }
    >
      {leadingIcon && (
        <span style={{ display: "inline-flex", color: "var(--md-sys-color-on-surface-variant)" }}>
          {leadingIcon}
        </span>
      )}
      <input {...rest} />
      {trailing}
    </div>
    {(errorText || helperText) && (
      <span
        style={{
          fontSize: 11.5,
          color: errorText
            ? "var(--md-sys-color-error)"
            : "var(--md-sys-color-on-surface-variant)",
        }}
      >
        {errorText || helperText}
      </span>
    )}
  </div>
);

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps {
  label?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  style?: React.CSSProperties;
}

export const Select: React.FC<SelectProps> = ({
  label,
  value,
  options,
  onChange,
  disabled,
  style,
}) => (
  <div className="m3-field-wrap" style={style}>
    {label && <label className="m3-field-label">{label}</label>}
    <div className="m3-input-box">
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        style={{ cursor: "pointer" }}
      >
        {options.map((opt) => (
          <option
            key={opt.value}
            value={opt.value}
            style={{
              backgroundColor: "var(--md-sys-color-surface-container-high)",
              color: "var(--md-sys-color-on-surface)",
            }}
          >
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  </div>
);

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
}

export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  disabled = false,
  label,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label || "Switch"}
    disabled={disabled}
    className="m3-switch"
    onClick={() => !disabled && onChange(!checked)}
  >
    <motion.span
      layout
      transition={M3_SPRING_FAST}
      className="m3-switch-thumb"
      style={{
        transform: "none",
        marginLeft: checked ? 22 : 4,
      }}
    />
  </button>
);

export interface SliderProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}

export const Slider: React.FC<SliderProps> = ({
  value,
  min,
  max,
  step = 1,
  disabled = false,
  onChange,
}) => (
  <input
    type="range"
    min={min}
    max={max}
    step={step}
    value={value}
    disabled={disabled}
    onChange={(e) => onChange(Number(e.target.value))}
    style={{
      width: "100%",
      accentColor: "var(--md-sys-color-primary)",
      cursor: disabled ? "not-allowed" : "pointer",
    }}
  />
);

export interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
  disabled?: boolean;
}

export const Checkbox: React.FC<CheckboxProps> = ({
  checked,
  onChange,
  label,
  disabled = false,
}) => (
  <label
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      cursor: disabled ? "not-allowed" : "pointer",
      fontSize: 13.5,
      opacity: disabled ? 0.5 : 1,
    }}
  >
    <input
      type="checkbox"
      checked={checked}
      disabled={disabled}
      onChange={(e) => onChange(e.target.checked)}
      style={{
        width: 16,
        height: 16,
        accentColor: "var(--md-sys-color-primary)",
        cursor: "inherit",
      }}
    />
    {label}
  </label>
);

export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  icon?: React.ReactNode;
}

export const Chip: React.FC<ChipProps> = ({
  selected = false,
  icon,
  className,
  style,
  children,
  type = "button",
  onPointerDown,
  ...rest
}) => {
  const { waves, onPointerDown: triggerRipple } = useRipple();
  return (
    <motion.button
      type={type}
      whileTap={{ scale: 0.96 }}
      transition={M3_SPRING_FAST}
      className={cx("m3-chip", selected && "m3-chip--selected", className)}
      style={{ position: "relative", overflow: "hidden", ...style }}
      onPointerDown={(e) => {
        triggerRipple(e);
        onPointerDown?.(e);
      }}
      {...(rest as any)}
    >
      <Ripple waves={waves} />
      {icon}
      {children}
    </motion.button>
  );
};

export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: "primary" | "secondary" | "success" | "warning" | "error" | "neutral";
}

const TAG_TONE_STYLES: Record<NonNullable<TagProps["tone"]>, React.CSSProperties> = {
  primary: {
    backgroundColor: "var(--md-sys-color-primary-container)",
    color: "var(--md-sys-color-on-primary-container)",
  },
  secondary: {
    backgroundColor: "var(--md-sys-color-secondary-container)",
    color: "var(--md-sys-color-on-secondary-container)",
  },
  success: {
    backgroundColor: "rgba(22, 163, 74, 0.14)",
    color: "#15803d",
  },
  warning: {
    backgroundColor: "rgba(217, 119, 6, 0.14)",
    color: "#b45309",
  },
  error: {
    backgroundColor: "var(--md-sys-color-error-container)",
    color: "var(--md-sys-color-on-error-container)",
  },
  neutral: {
    backgroundColor: "var(--md-sys-color-surface-container-highest)",
    color: "var(--md-sys-color-on-surface-variant)",
  },
};

export const Tag: React.FC<TagProps> = ({
  tone = "secondary",
  style,
  className,
  children,
  ...rest
}) => (
  <span
    className={cx("m3-tag", className)}
    style={{ ...TAG_TONE_STYLES[tone], ...style }}
    {...rest}
  >
    {children}
  </span>
);

export interface TabItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
}

export interface TabsProps {
  tabs: TabItem[];
  activeKey: string;
  onChange: (key: string) => void;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, activeKey, onChange }) => {
  const tabsId = useId();
  return (
    <div
      role="tablist"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: 4,
        borderRadius: "var(--md-sys-shape-corner-full)",
        backgroundColor: "var(--md-sys-color-surface-container)",
        border: "1px solid var(--md-sys-color-outline-variant)",
      }}
    >
      {tabs.map((tab) => {
        const active = tab.key === activeKey;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.key)}
            style={{
              position: "relative",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              height: 32,
              padding: "0 14px",
              borderRadius: "var(--md-sys-shape-corner-full)",
              border: "none",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: active ? 600 : 500,
              backgroundColor: "transparent",
              color: active
                ? "var(--md-sys-color-on-secondary-container)"
                : "var(--md-sys-color-on-surface-variant)",
              transition: "color 160ms ease",
            }}
          >
            {active && (
              <motion.span
                layoutId={`${tabsId}-pill`}
                transition={M3_SPRING_SPATIAL}
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "var(--md-sys-shape-corner-full)",
                  backgroundColor: "var(--md-sys-color-secondary-container)",
                  zIndex: 0,
                }}
              />
            )}
            <span style={{ position: "relative", zIndex: 1, display: "inline-flex", alignItems: "center", gap: 6 }}>
              {tab.icon}
              <span>{tab.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
};

export interface SegmentedButtonProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
}

export const SegmentedButton: React.FC<SegmentedButtonProps> = ({
  options,
  value,
  onChange,
}) => {
  const segId = useId();
  return (
    <div
      style={{
        display: "inline-flex",
        borderRadius: "var(--md-sys-shape-corner-full)",
        border: "1px solid var(--md-sys-color-outline)",
        overflow: "hidden",
      }}
    >
      {options.map((opt, index) => {
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            style={{
              position: "relative",
              height: 32,
              padding: "0 14px",
              border: "none",
              borderLeft:
                index > 0 ? "1px solid var(--md-sys-color-outline)" : "none",
              cursor: "pointer",
              fontSize: 12.5,
              fontWeight: 500,
              backgroundColor: "transparent",
              color: selected
                ? "var(--md-sys-color-on-secondary-container)"
                : "var(--md-sys-color-on-surface)",
            }}
          >
            {selected && (
              <motion.span
                layoutId={`${segId}-seg`}
                transition={M3_SPRING_SPATIAL}
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundColor: "var(--md-sys-color-secondary-container)",
                  zIndex: 0,
                }}
              />
            )}
            <span style={{ position: "relative", zIndex: 1 }}>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: number | string;
  closeOnOverlayClick?: boolean;
  showCloseButton?: boolean;
}

export const Dialog: React.FC<DialogProps> = ({
  open,
  onClose,
  title,
  children,
  footer,
  maxWidth = 480,
  closeOnOverlayClick = true,
  showCloseButton = true,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="m3-dialog-scrim"
          onClick={() => closeOnOverlayClick && onClose()}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={M3_SPRING_SPATIAL}
            className="m3-dialog"
            style={{ maxWidth }}
            onClick={(e) => e.stopPropagation()}
          >
            {(title || showCloseButton) && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "18px 22px 10px",
                  gap: 12,
                }}
              >
                <div style={{ fontSize: 17, fontWeight: 600 }}>{title}</div>
                {showCloseButton && (
                  <IconButton
                    size="sm"
                    icon={<LuX />}
                    label="Close"
                    onClick={onClose}
                  />
                )}
              </div>
            )}
            <div
              style={{
                padding: "8px 22px 16px",
                overflowY: "auto",
                fontSize: 13.5,
              }}
            >
              {children}
            </div>
            {footer && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  gap: 10,
                  padding: "10px 22px 18px",
                }}
              >
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export interface PopoverProps {
  trigger: (props: { onClick: () => void; open: boolean }) => React.ReactNode;
  children: (close: () => void) => React.ReactNode;
  align?: "left" | "right";
  direction?: "top" | "bottom";
}

export const Popover: React.FC<PopoverProps> = ({
  trigger,
  children,
  align = "right",
  direction = "top",
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("mousedown", onPointerDown);
    return () => window.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  return (
    <div ref={rootRef} style={{ position: "relative", display: "inline-flex" }}>
      {trigger({ onClick: () => setOpen((v) => !v), open })}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: direction === "top" ? 8 : -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: direction === "top" ? 8 : -8 }}
            transition={M3_SPRING_FAST}
            style={{
              position: "absolute",
              [direction === "top" ? "bottom" : "top"]: "calc(100% + 8px)",
              [align]: 0,
              zIndex: 900,
              minWidth: 240,
              maxHeight: 320,
              overflowY: "auto",
              borderRadius: "var(--md-sys-shape-corner-large)",
              backgroundColor: "var(--md-sys-color-surface-container-high)",
              border: "1px solid var(--md-sys-color-outline-variant)",
              boxShadow: "var(--md-sys-elevation-level2)",
              padding: 6,
            }}
          >
            {children(() => setOpen(false))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const LinearProgress: React.FC<{ value?: number }> = ({ value = 0 }) => (
  <div className="m3-progress-track">
    <div
      className="m3-progress-fill"
      style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
    />
  </div>
);

export const CircularProgress: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <span
    className="m3-spinner"
    style={{ width: size, height: size, display: "inline-block" }}
  />
);

export const Divider: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <hr
    style={{
      border: "none",
      borderTop: "1px solid var(--md-sys-color-outline-variant)",
      margin: "8px 0",
      ...style,
    }}
  />
);

export interface OptionRowProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const OptionRow: React.FC<OptionRowProps> = ({
  title,
  description,
  icon,
  action,
}) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 16,
      padding: "12px 16px",
      minHeight: 54,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0, flex: 1 }}>
      {icon && (
        <span
          style={{
            display: "inline-flex",
            fontSize: 18,
            color: "var(--md-sys-color-primary)",
            flexShrink: 0,
          }}
        >
          {icon}
        </span>
      )}
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 500 }}>{title}</div>
        {description && (
          <div
            style={{
              fontSize: 12,
              color: "var(--md-sys-color-on-surface-variant)",
              marginTop: 2,
            }}
          >
            {description}
          </div>
        )}
      </div>
    </div>
    {action && <div style={{ flexShrink: 0 }}>{action}</div>}
  </div>
);

export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      padding: "36px 20px",
      gap: 10,
      color: "var(--md-sys-color-on-surface-variant)",
    }}
  >
    {icon && <div style={{ fontSize: 36, opacity: 0.7 }}>{icon}</div>}
    <div style={{ fontSize: 15, fontWeight: 600, color: "var(--md-sys-color-on-surface)" }}>
      {title}
    </div>
    {description && <div style={{ fontSize: 13, maxWidth: 380 }}>{description}</div>}
    {action && <div style={{ marginTop: 6 }}>{action}</div>}
  </div>
);
