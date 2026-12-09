import { getCurrentWindow } from "@tauri-apps/api/window";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { LuMaximize2, LuMinimize2, LuMinus, LuX } from "react-icons/lu";
import { useLocation } from "react-router-dom";
import { useLauncherConfig } from "@/contexts/config";
import { useExtensionHost } from "@/contexts/extension/host";
import { IconButton } from "@/ui";

export const LuminaMark: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ flexShrink: 0 }}
  >
    <defs>
      <linearGradient id="lumina-mark-grad" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="55%" stopColor="#1a68d1" />
        <stop offset="100%" stopColor="#2563eb" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="28" height="28" rx="9" fill="url(#lumina-mark-grad)" />
    <path
      d="M16 7.5L18.4 13.6L24.5 16L18.4 18.4L16 24.5L13.6 18.4L7.5 16L13.6 13.6L16 7.5Z"
      fill="#ffffff"
    />
  </svg>
);

export const WindowTitlebar: React.FC = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const { config } = useLauncherConfig();
  const { extensionList } = useExtensionHost();
  const osType = config.basicInfo.osType;

  const isLinux = osType === "linux";
  const isMac = osType === "macos" || osType === "darwin";
  const isWindows = osType === "windows";
  const titlebarHeight = isWindows ? 32 : 28;

  const [isMacFullscreen, setIsMacFullscreen] = useState(false);
  const [isLinuxMaximized, setIsLinuxMaximized] = useState(false);
  const [isMainWindow, setIsMainWindow] = useState(true);
  const [windowTitle, setWindowTitle] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const currentWindow = getCurrentWindow();
    const isMain = currentWindow.label === "main";
    setIsMainWindow(isMain);
    if (isMain) return;

    const titleKey: Record<string, string> = {
      "/standalone/game-error": "Tauri.windowTitle.gameError",
      "/standalone/game-log": "Tauri.windowTitle.gameLog",
    };

    const key = titleKey[location.pathname];
    if (key) {
      setWindowTitle(t(key));
    } else {
      currentWindow.title().then(setWindowTitle).catch(() => {});
    }
  }, [location.pathname, t]);

  useEffect(() => {
    if (typeof window === "undefined" || !isLinux) return;
    const currentWindow = getCurrentWindow();
    let unlisten: (() => void) | undefined;
    currentWindow.isMaximized().then(setIsLinuxMaximized).catch(() => {});
    currentWindow
      .onResized(async () => {
        setIsLinuxMaximized(await currentWindow.isMaximized());
      })
      .then((fn) => {
        unlisten = fn;
      })
      .catch(() => {});
    return () => unlisten?.();
  }, [isLinux]);

  useEffect(() => {
    if (typeof window === "undefined" || !isWindows) return;
    const host = document.getElementById("lumina-window-decorum-host");
    if (!host) return;
    const allHosts = Array.from(
      document.querySelectorAll<HTMLElement>("[data-tauri-decorum-tb]")
    );
    allHosts.forEach((el) => {
      if (el === host) return;
      const buttons = Array.from(el.querySelectorAll<HTMLElement>(".decorum-tb-btn"));
      if (buttons.length > 0 && host.querySelector(".decorum-tb-btn") === null) {
        buttons.forEach((btn) => host.appendChild(btn));
      }
      el.remove();
    });
  }, [isWindows]);

  useEffect(() => {
    if (typeof window === "undefined" || !isMac) return;
    const currentWindow = getCurrentWindow();
    let unlisten: (() => void) | undefined;
    currentWindow.isFullscreen().then(setIsMacFullscreen).catch(() => {});
    currentWindow
      .onResized(async () => {
        setIsMacFullscreen(await currentWindow.isFullscreen());
      })
      .then((fn) => {
        unlisten = fn;
      })
      .catch(() => {});
    return () => unlisten?.();
  }, [isMac]);

  if (isMac && isMacFullscreen) return null;

  const extensionIdentifier = location.pathname.startsWith("/extension/")
    ? decodeURIComponent(location.pathname.slice("/extension/".length).split("/")[0])
    : undefined;
  const extensionName = extensionList?.find(
    (e) => e.identifier === extensionIdentifier
  )?.name;

  return (
    <header
      style={{
        height: titlebarHeight,
        minHeight: titlebarHeight,
        display: "flex",
        alignItems: "center",
        paddingLeft: 10,
        backgroundColor: "var(--md-sys-color-surface-glass-strong)",
        backdropFilter: "blur(8px) saturate(140%)",
        borderBottom: "1px solid var(--md-sys-color-outline-variant)",
        zIndex: 9999,
        position: "relative",
      }}
    >
      {isMainWindow && extensionName && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
            fontSize: 12.5,
            color: "var(--md-sys-color-on-surface-variant)",
          }}
        >
          {t("WindowTitlebar.extensionProvidedPage", { name: extensionName })}
        </div>
      )}

      <div
        id="lumina-window-drag-region"
        data-tauri-drag-region
        style={{
          flex: 1,
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        {(isWindows || isLinux) && <LuminaMark size={16} />}
        {!isMainWindow && windowTitle && (
          <span
            className="ellipsis-text"
            style={{
              marginLeft: isMac ? 64 : 2,
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            {windowTitle}
          </span>
        )}
      </div>

      {isWindows && (
        <div
          id="lumina-window-decorum-host"
          data-tauri-decorum-tb
          style={{ display: "flex", height: "100%" }}
        />
      )}

      {isLinux && (
        <div style={{ display: "flex", alignItems: "center", gap: 4, paddingRight: 8 }}>
          <IconButton
            size="sm"
            icon={<LuMinus size={14} />}
            label="Minimize"
            onClick={() => getCurrentWindow().minimize()}
          />
          <IconButton
            size="sm"
            icon={isLinuxMaximized ? <LuMinimize2 size={13} /> : <LuMaximize2 size={13} />}
            label="Maximize"
            onClick={() => getCurrentWindow().toggleMaximize()}
          />
          <IconButton
            size="sm"
            icon={<LuX size={14} />}
            label="Close"
            onClick={() => getCurrentWindow().close()}
          />
        </div>
      )}
    </header>
  );
};
