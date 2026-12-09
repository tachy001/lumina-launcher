import { exit } from "@tauri-apps/api/app";
import { appLogDir, join } from "@tauri-apps/api/path";
import { openPath } from "@tauri-apps/plugin-opener";
import { AnimatePresence, motion, MotionGlobalConfig } from "framer-motion";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { useLauncherConfig } from "@/contexts/config";
import { useSharedModals } from "@/contexts/shared-modal";
import { useDeepLink } from "@/hooks/deep-link";
import useKeyboardShortcut from "@/hooks/keyboard-shortcut";
import { M3_TRANSITION_PAGE, useM3Theme } from "@/ui";
import { NavigationRail } from "./NavigationRail";
import { WindowTitlebar } from "./WindowTitlebar";

export const WALLPAPER_PREFS_EVENT = "lumina:wallpaper-prefs-change";

export const getWallpaperPrefs = () => ({
  blur: Number(localStorage.getItem("lumina.bg.blur") ?? 4),
  scrim: Number(localStorage.getItem("lumina.bg.scrim") ?? 22),
});

export const AppShell: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const location = useLocation();
  const { t } = useTranslation();
  const { colorMode } = useM3Theme();
  const isStandAlone = location.pathname.startsWith("/standalone");
  const { config, update, bgImageSrc, isBgDarken } = useLauncherConfig();
  const { openGenericConfirmDialog, openSharedModal } = useSharedModals();
  const isStartupFlowStarted = useRef(false);
  const [bgPrefs, setBgPrefs] = useState(getWallpaperPrefs);

  useEffect(() => {
    const onPrefs = () => setBgPrefs(getWallpaperPrefs());
    window.addEventListener(WALLPAPER_PREFS_EVENT, onPrefs);
    return () => window.removeEventListener(WALLPAPER_PREFS_EVENT, onPrefs);
  }, []);

  useDeepLink({ trigger: () => false, onCall: () => {} });
  useKeyboardShortcut(
    { all: { key: "k", ctrlKey: true } },
    () => openSharedModal("spotlight-search")
  );

  useEffect(() => {
    MotionGlobalConfig.skipAnimations =
      config.appearance.accessibility.reduceMotion;
  }, [config.appearance.accessibility.reduceMotion]);

  const openUnavailableExePathDialog = useCallback(
    (onContinue: () => void) => {
      openGenericConfirmDialog({
        title: t("UnavailableExePathAlertDialog.dialog.title"),
        body: t("UnavailableExePathAlertDialog.dialog.content"),
        btnCancel: t("UnavailableExePathAlertDialog.dialog.btnContinue"),
        onCancelCallback: onContinue,
        btnOK: t("General.exit"),
        onOKCallback: () => exit(0),
        isAlert: true,
        closeOnEsc: false,
        closeOnOverlayClick: false,
        showCloseBtn: false,
      });
    },
    [openGenericConfirmDialog, t]
  );

  const openLastExitedAbnormallyDialog = useCallback(
    (onContinue: () => void) => {
      openGenericConfirmDialog({
        title: t("LastExitedAbnormallyDialog.dialog.title"),
        btnCancel: "",
        showSuppressBtn: true,
        suppressKey: "lastExitedAbnormally",
        onOKCallback: onContinue,
        onCancelCallback: onContinue,
        body: (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span className="secondary-text">
              {t("LastExitedAbnormallyDialog.dialog.content")}
            </span>
            <button
              type="button"
              className="m3-btn m3-btn--text m3-btn--sm"
              style={{ alignSelf: "flex-start" }}
              onClick={async () => {
                const _appLogDir = await appLogDir();
                const launcherLogDir = await join(_appLogDir, "launcher");
                await openPath(launcherLogDir);
              }}
            >
              {t("LastExitedAbnormallyDialog.dialog.viewLog")}
            </button>
          </div>
        ),
      });
    },
    [openGenericConfirmDialog, t]
  );

  useEffect(() => {
    if (config.mocked || isStandAlone || isStartupFlowStarted.current) return;
    isStartupFlowStarted.current = true;
    update("lastRunExitedNormally", false);

    const handleStartup = async () => {
      if (!config.basicInfo.isExePathAvailable) {
        await new Promise<void>((resolve) =>
          openUnavailableExePathDialog(resolve)
        );
      }
      if (!config.lastRunExitedNormally) {
        await new Promise<void>((resolve) =>
          openLastExitedAbnormallyDialog(resolve)
        );
      }
      if (!config.runCount) {
        setTimeout(() => openSharedModal("welcome-and-terms"), 300);
      } else {
        update("runCount", config.runCount + 1);
      }
    };

    void handleStartup();
  }, [
    config.mocked,
    config.runCount,
    config.lastRunExitedNormally,
    config.basicInfo.isExePathAvailable,
    isStandAlone,
    openLastExitedAbnormallyDialog,
    openUnavailableExePathDialog,
    openSharedModal,
    update,
  ]);

  const routeKey = location.pathname.split("/")[1] || "launch";

  return (
    <div
      style={{
        position: "relative",
        width: "100vw",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        backgroundColor: isStandAlone
          ? "var(--md-sys-color-surface)"
          : colorMode === "dark"
            ? "#0f141c"
            : "#eef4ff",
      }}
    >
      {/* Cross-fading Wallpaper Layer */}
      {!isStandAlone && bgImageSrc && (
        <AnimatePresence>
          <motion.div
            key={bgImageSrc}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: `url("${bgImageSrc}")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              filter: bgPrefs.blur > 0 ? `blur(${bgPrefs.blur}px) scale(1.03)` : undefined,
              zIndex: 0,
            }}
          />
        </AnimatePresence>
      )}

      {/* M3 Tonal Fusion Scrim */}
      {!isStandAlone && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: `color-mix(in srgb, var(--md-sys-color-surface) ${bgPrefs.scrim}%, transparent)`,
            zIndex: 0,
          }}
        />
      )}

      {!isStandAlone && isBgDarken && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "rgba(9, 13, 22, 0.36)",
            zIndex: 0,
          }}
        />
      )}

      <div
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          flex: 1,
          minHeight: 0,
        }}
      >
        <WindowTitlebar />
        <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
          {!isStandAlone && <NavigationRail />}
          <main
            style={{
              flex: 1,
              minWidth: 0,
              minHeight: 0,
              margin: isStandAlone ? 0 : "4px 12px 12px 0",
              borderRadius: isStandAlone ? 0 : 28,
              overflow: "hidden",
              position: "relative",
            }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={routeKey}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={M3_TRANSITION_PAGE}
                style={{ height: "100%", width: "100%" }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </div>
  );
};
