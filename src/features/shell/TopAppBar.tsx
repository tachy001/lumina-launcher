import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  LuArrowDownToLine,
  LuBox,
  LuCircleUserRound,
  LuCompass,
  LuSearch,
  LuSettings,
  LuZap,
} from "react-icons/lu";
import { useLocation, useNavigate } from "react-router-dom";
import { useLauncherConfig } from "@/contexts/config";
import { useSharedModals } from "@/contexts/shared-modal";
import { useTaskContext } from "@/contexts/task";
import { LuminaMark } from "./WindowTitlebar";

export const TopAppBar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { config } = useLauncherConfig();
  const { openSharedModal } = useSharedModals();
  const { tasks, generalPercent } = useTaskContext();

  const discoverMode = config.general.functionality.discoverPage;
  const headNavStyle = config.appearance.theme.headNavStyle;
  const isSimplified = headNavStyle === "simplified";

  const navItems = useMemo(() => {
    const items: Array<{
      key: string;
      label: string;
      icon: React.ReactNode;
      path?: string;
      onClick?: () => void;
    }> = [
      { key: "launch", label: t("HeadNavBar.navList.launch"), icon: <LuZap size={15} />, path: "/launch" },
      { key: "instances", label: t("HeadNavBar.navList.instances"), icon: <LuBox size={15} />, path: "/instances" },
      { key: "accounts", label: t("HeadNavBar.navList.accounts"), icon: <LuCircleUserRound size={15} />, path: "/accounts" },
    ];

    if (discoverMode === "on") {
      items.push({
        key: "discover",
        label: t("HeadNavBar.navList.discover"),
        icon: <LuCompass size={15} />,
        path: "/discover",
      });
    } else if (discoverMode === "search-only") {
      items.push({
        key: "search",
        label: t("HeadNavBar.navList.search"),
        icon: <LuSearch size={15} />,
        onClick: () => openSharedModal("spotlight-search"),
      });
    }

    items.push({
      key: "settings",
      label: t("HeadNavBar.navList.settings"),
      icon: <LuSettings size={15} />,
      path: "/settings",
    });
    return items;
  }, [discoverMode, openSharedModal, t]);

  return (
    <div style={{ display: "flex", justifyContent: "center", padding: "14px 16px 8px" }}>
      <nav
        className="m3-card m3-card--glass"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 14,
          padding: "6px 18px",
          borderRadius: "var(--md-sys-shape-corner-full)",
        }}
      >
        <div
          onClick={() => navigate("/launch")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            cursor: "pointer",
            fontWeight: 700,
            fontSize: 14.5,
            paddingRight: 4,
          }}
        >
          <LuminaMark size={20} />
          <span>{t("LogoTitle.short", { defaultValue: "Lumina" })}</span>
        </div>

        <div style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          {navItems.map((item) => {
            const active = item.path ? location.pathname.startsWith(item.path) : false;
            return (
              <button
                key={item.key}
                type="button"
                title={item.label}
                onClick={() => {
                  if (item.onClick) item.onClick();
                  else if (item.path) navigate(item.path);
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  height: 32,
                  padding: isSimplified && !active ? "0 10px" : "0 14px",
                  borderRadius: "var(--md-sys-shape-corner-full)",
                  border: "none",
                  cursor: "pointer",
                  fontSize: 13.5,
                  fontWeight: active ? 600 : 500,
                  backgroundColor: active
                    ? "var(--md-sys-color-secondary-container)"
                    : "transparent",
                  color: active
                    ? "var(--md-sys-color-on-secondary-container)"
                    : "var(--md-sys-color-on-surface-variant)",
                  transition: "background-color 180ms var(--md-sys-motion-easing-emphasized), color 180ms ease",
                }}
              >
                {item.icon}
                {(!isSimplified || active) && <span>{item.label}</span>}
              </button>
            );
          })}
        </div>

        {tasks.length > 0 && (
          <button
            type="button"
            onClick={() => navigate("/downloads")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              height: 30,
              padding: "0 12px",
              borderRadius: "var(--md-sys-shape-corner-full)",
              border: "1px solid var(--md-sys-color-outline-variant)",
              backgroundColor: "var(--md-sys-color-primary-container)",
              color: "var(--md-sys-color-on-primary-container)",
              fontSize: 12.5,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <LuArrowDownToLine size={14} />
            <span>
              {generalPercent !== undefined
                ? `${Math.round(generalPercent)}%`
                : `${tasks.length}`}
            </span>
          </button>
        )}
      </nav>
    </div>
  );
};
