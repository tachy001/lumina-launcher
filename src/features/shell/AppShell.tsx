import { exit } from "@tauri-apps/api/app";
import { appLogDir, join } from "@tauri-apps/api/path";
import { openPath } from "@tauri-apps/plugin-opener";
import { MotionGlobalConfig } from "framer-motion";
import React, { useCallback, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { useLauncherConfig } from "@/contexts/config";
import { useSharedModals } from "@/contexts/shared-modal";
import { useDeepLink } from "@/hooks/deep-link";
import useKeyboardShortcut from "@/hooks/keyboard-shortcut";
import { useM3Theme } from "@/ui";
import { TopAppBar } from "./TopAppBar";
import { WindowTitlebar } from "./WindowTitlebar";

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
      {!isStandAlone && bgImageSrc && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `url("${bgImageSrc}")`,
            backgroundSize: "cover",
            backgroundPosition: "center",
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
            backgroundColor: "rgba(9, 13, 22, 0.42)",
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
        {!isStandAlone && <TopAppBar />}
        <main style={{ flex: 1, minHeight: 0, overflow: "hidden" }}>
          {children}
        </main>
      </div>
    </div>
  );
};
