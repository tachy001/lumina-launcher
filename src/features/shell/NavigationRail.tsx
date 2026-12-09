import { motion } from "framer-motion";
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
import { IconButton, LuminaBrandIcon, M3_SPRING_FAST, M3_SPRING_SPATIAL } from "@/ui";

export const NavigationRail: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { config } = useLauncherConfig();
  const { openSharedModal } = useSharedModals();
  const { tasks, generalPercent } = useTaskContext();

  const discoverMode = config.general.functionality.discoverPage;

  const navItems = useMemo(() => {
    const items: Array<{
      key: string;
      label: string;
      icon: React.ReactNode;
      path?: string;
      onClick?: () => void;
    }> = [
      { key: "launch", label: t("HeadNavBar.navList.launch"), icon: <LuZap size={19} />, path: "/launch" },
      { key: "instances", label: t("HeadNavBar.navList.instances"), icon: <LuBox size={19} />, path: "/instances" },
      { key: "accounts", label: t("HeadNavBar.navList.accounts"), icon: <LuCircleUserRound size={19} />, path: "/accounts" },
    ];

    if (discoverMode === "on") {
      items.push({
        key: "discover",
        label: t("HeadNavBar.navList.discover"),
        icon: <LuCompass size={19} />,
        path: "/discover",
      });
    }

    items.push({
      key: "settings",
      label: t("HeadNavBar.navList.settings"),
      icon: <LuSettings size={19} />,
      path: "/settings",
    });

    return items;
  }, [discoverMode, t]);

  return (
    <aside
      style={{
        width: 84,
        flexShrink: 0,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "14px 8px 18px",
        zIndex: 10,
      }}
    >
      {/* Brand Mark */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        transition={M3_SPRING_FAST}
        onClick={() => navigate("/launch")}
        title="晴屿启动器 · Lumina"
        style={{
          border: "none",
          background: "transparent",
          padding: 4,
          cursor: "pointer",
          borderRadius: 14,
        }}
      >
        <LuminaBrandIcon size={34} />
      </motion.button>

      {/* Main Navigation Destinations */}
      <nav
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
          width: "100%",
        }}
      >
        {navItems.map((item) => {
          const active = item.path ? location.pathname.startsWith(item.path) : false;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                if (item.onClick) item.onClick();
                else if (item.path) navigate(item.path);
              }}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 4,
                width: "100%",
                padding: "2px 0",
                border: "none",
                background: "transparent",
                cursor: "pointer",
                color: active
                  ? "var(--md-sys-color-on-surface)"
                  : "var(--md-sys-color-on-surface-variant)",
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: 56,
                  height: 32,
                  borderRadius: "var(--md-sys-shape-corner-full)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {active && (
                  <motion.div
                    layoutId="m3-nav-rail-pill"
                    transition={M3_SPRING_SPATIAL}
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: "var(--md-sys-shape-corner-full)",
                      backgroundColor: "var(--md-sys-color-secondary-container)",
                    }}
                  />
                )}
                <motion.span
                  animate={{ scale: active ? 1.06 : 1 }}
                  transition={M3_SPRING_FAST}
                  style={{
                    position: "relative",
                    zIndex: 1,
                    display: "inline-flex",
                    color: active
                      ? "var(--md-sys-color-on-secondary-container)"
                      : "var(--md-sys-color-on-surface-variant)",
                  }}
                >
                  {item.icon}
                </motion.span>
              </div>
              <span
                className="ellipsis-text"
                style={{
                  fontSize: 11.5,
                  fontWeight: active ? 600 : 500,
                  maxWidth: 72,
                }}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Utility Actions */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
        <IconButton
          size="md"
          variant="tonal"
          icon={<LuSearch size={18} />}
          label={`${t("HeadNavBar.navList.search")} (Ctrl+K)`}
          onClick={() => openSharedModal("spotlight-search")}
        />
        {tasks.length > 0 && (
          <motion.button
            type="button"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => navigate("/downloads")}
            title={t("DownloadsPage.title", { defaultValue: "Downloads" })}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              width: 48,
              height: 44,
              borderRadius: 14,
              border: "1px solid var(--md-sys-color-outline-variant)",
              backgroundColor: "var(--md-sys-color-primary-container)",
              color: "var(--md-sys-color-on-primary-container)",
              fontSize: 11,
              fontWeight: 600,
              cursor: "pointer",
              gap: 2,
            }}
          >
            <LuArrowDownToLine size={15} />
            <span>
              {generalPercent !== undefined
                ? `${Math.round(generalPercent)}%`
                : tasks.length}
            </span>
          </motion.button>
        )}
      </div>
    </aside>
  );
};
