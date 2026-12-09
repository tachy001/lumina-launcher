import { appLogDir } from "@tauri-apps/api/path";
import { open } from "@tauri-apps/plugin-dialog";
import { openPath } from "@tauri-apps/plugin-opener";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  LuCpu,
  LuDownload,
  LuGamepad2,
  LuInfo,
  LuPalette,
  LuPuzzle,
  LuSettings,
} from "react-icons/lu";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useLauncherConfig } from "@/contexts/config";
import { useExtensionHost } from "@/contexts/extension/host";
import { useToast } from "@/contexts/toast";
import { getWallpaperPrefs, WALLPAPER_PREFS_EVENT } from "@/features/shell/AppShell";
import { localeResources } from "@/locales";
import { ConfigService } from "@/services/config";
import { ExtensionService } from "@/services/extension";
import { UtilsService } from "@/services/utils";
import {
  Button,
  Card,
  M3_SEED_PALETTES,
  OptionRow,
  SegmentedButton,
  Select,
  Slider,
  Switch,
  Tag,
  TextField,
} from "@/ui";

const GeneralSettings: React.FC = () => {
  const { t } = useTranslation();
  const toast = useToast();
  const { config, update, handleCheckLauncherUpdate } = useLauncherConfig();

  return (
    <Card variant="elevated" padding={4}>
      <OptionRow
        title={t("GeneralSettingsPage.general.settings.language.title", { defaultValue: "Language" })}
        action={
          <Select
            value={config.general.general.language}
            onChange={(v) => update("general.general.language", v)}
            options={Object.entries(localeResources).map(([code, meta]) => ({
              value: code,
              label: meta.display_name || code,
            }))}
          />
        }
      />
      <OptionRow
        title={t("GeneralSettingsPage.functionality.settings.discoverPage.title", { defaultValue: "Discover Page" })}
        action={
          <SegmentedButton
            value={config.general.functionality.discoverPage}
            onChange={(v) => update("general.functionality.discoverPage", v)}
            options={[
              { value: "on", label: "On" },
              { value: "search-only", label: "Search" },
              { value: "off", label: "Off" },
            ]}
          />
        }
      />
      <OptionRow
        title="Auto-Download Mojang Java"
        action={
          <Switch
            checked={config.general.functionality.autoDownloadJava}
            onChange={(v) => update("general.functionality.autoDownloadJava", v)}
          />
        }
      />
      <OptionRow
        title="Check for Launcher Updates"
        action={
          <Button
            size="sm"
            variant="tonal"
            onClick={async () => {
              const info = await handleCheckLauncherUpdate();
              toast({ title: `Latest: ${info.version || "Up to date"}`, status: "info" });
            }}
          >
            Check Now
          </Button>
        }
      />
      <OptionRow
        title="Launcher Configuration"
        action={
          <div style={{ display: "flex", gap: 8 }}>
            <Button size="sm" variant="outlined" onClick={() => ConfigService.revealLauncherConfig()}>
              Reveal File
            </Button>
            <Button size="sm" variant="danger" onClick={() => ConfigService.resetLauncherConfig()}>
              Reset
            </Button>
          </div>
        }
      />
    </Card>
  );
};

const BUILT_IN_WALLPAPERS = [
  { id: "%built-in:Horizon", name: "Horizon 晴屿晨曦", thumb: "/images/backgrounds/Horizon-thumbnail.jpg" },
  { id: "%built-in:Aurora", name: "Aurora 流光弥散", thumb: "/images/backgrounds/Aurora-thumbnail.jpg" },
  { id: "%built-in:CloudIsles", name: "CloudIsles 浮空微风", thumb: "/images/backgrounds/CloudIsles-thumbnail.jpg" },
];

const AppearanceSettings: React.FC = () => {
  const { t } = useTranslation();
  const toast = useToast();
  const { config, update } = useLauncherConfig();
  const theme = config.appearance.theme;
  const bg = config.appearance.background;
  const [bgPrefs, setBgPrefs] = useState(getWallpaperPrefs);

  const updateBgPrefs = (key: "blur" | "scrim", val: number) => {
    localStorage.setItem(`lumina.bg.${key}`, String(val));
    setBgPrefs((prev) => ({ ...prev, [key]: val }));
    window.dispatchEvent(new Event(WALLPAPER_PREFS_EVENT));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Card variant="elevated" padding={14}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>
            {t("AppearanceSettingsPage.background.settings.choice.title", { defaultValue: "Wallpaper Gallery" })}
          </div>
          <Button
            size="sm"
            variant="tonal"
            onClick={async () => {
              const selected = await open({
                multiple: false,
                filters: [{ name: "Image", extensions: ["png", "jpg", "jpeg", "webp"] }],
              });
              if (typeof selected === "string") {
                const res = await ConfigService.addCustomBackground(selected);
                if (res.status === "success") {
                  update("appearance.background.choice", res.data);
                  toast({ title: res.message, status: "success" });
                } else {
                  toast({ title: res.message, description: res.details, status: "error" });
                }
              }
            }}
          >
            + Custom Wallpaper
          </Button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
          {BUILT_IN_WALLPAPERS.map((wp) => {
            const active = bg.choice === wp.id || (wp.id === "%built-in:Horizon" && bg.choice === "%built-in:Meadow");
            return (
              <button
                key={wp.id}
                type="button"
                onClick={() => update("appearance.background.choice", wp.id)}
                style={{
                  padding: 0,
                  borderRadius: 14,
                  overflow: "hidden",
                  border: active
                    ? "2.5px solid var(--md-sys-color-primary)"
                    : "1px solid var(--md-sys-color-outline-variant)",
                  backgroundColor: "var(--md-sys-color-surface-container-low)",
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <img
                  src={wp.thumb}
                  alt={wp.name}
                  style={{ width: "100%", height: 78, objectFit: "cover", display: "block" }}
                />
                <div style={{ padding: "6px 8px", fontSize: 12, fontWeight: active ? 600 : 500 }}>
                  {wp.name}
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      <Card variant="elevated" padding={4}>
        <OptionRow
          title={t("AppearanceSettingsPage.theme.settings.colorMode.title", { defaultValue: "Color Mode" })}
          action={
            <SegmentedButton
              value={theme.colorMode}
              onChange={(v) => update("appearance.theme.colorMode", v)}
              options={[
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
                { value: "system", label: "System" },
              ]}
            />
          }
        />
        <OptionRow
          title={t("AppearanceSettingsPage.theme.settings.primaryColor.title", { defaultValue: "Material 3 Seed Color" })}
          action={
            <div style={{ display: "flex", gap: 8 }}>
              {Object.values(M3_SEED_PALETTES).map((p) => {
                const active = (theme.primaryColor || "blue") === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    title={p.label}
                    onClick={() => update("appearance.theme.primaryColor", p.id)}
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 9999,
                      backgroundColor: p.swatch,
                      border: active ? "2.5px solid var(--md-sys-color-on-surface)" : "2px solid transparent",
                      cursor: "pointer",
                    }}
                  />
                );
              })}
            </div>
          }
        />
        <OptionRow
          title={`Wallpaper Blur (${bgPrefs.blur}px)`}
          action={
            <div style={{ width: 160 }}>
              <Slider min={0} max={24} value={bgPrefs.blur} onChange={(v) => updateBgPrefs("blur", v)} />
            </div>
          }
        />
        <OptionRow
          title={`Tonal Scrim Opacity (${bgPrefs.scrim}%)`}
          action={
            <div style={{ width: 160 }}>
              <Slider min={0} max={80} value={bgPrefs.scrim} onChange={(v) => updateBgPrefs("scrim", v)} />
            </div>
          }
        />
        <OptionRow
          title="Auto-Darken Wallpaper in Dark Mode"
          action={
            <Switch
              checked={bg.autoDarken}
              onChange={(v) => update("appearance.background.autoDarken", v)}
            />
          }
        />
        <OptionRow
          title={t("AppearanceSettingsPage.accessibility.settings.disableAnimations.title", { defaultValue: "Reduce Motion" })}
          action={
            <Switch
              checked={config.appearance.accessibility.reduceMotion}
              onChange={(v) => update("appearance.accessibility.reduceMotion", v)}
            />
          }
        />
      </Card>
    </div>
  );
};

const DownloadSettings: React.FC = () => {
  const toast = useToast();
  const { config, update } = useLauncherConfig();
  const [pingResult, setPingResult] = useState<string>("");

  return (
    <Card variant="elevated" padding={4}>
      <OptionRow
        title="Download Source Strategy"
        action={
          <SegmentedButton
            value={config.download.source.strategy}
            onChange={(v) => update("download.source.strategy", v)}
            options={[
              { value: "auto", label: "Auto" },
              { value: "official", label: "Official" },
              { value: "bmclapi", label: "BMCLAPI" },
            ]}
          />
        }
      />
      <OptionRow
        title={`Concurrent Downloads (${config.download.transmission.concurrentCount})`}
        action={
          <div style={{ width: 160 }}>
            <Slider
              min={1}
              max={64}
              value={config.download.transmission.concurrentCount}
              onChange={(v) => update("download.transmission.concurrentCount", v)}
            />
          </div>
        }
      />
      <OptionRow
        title="Mirror Latency Test"
        description={pingResult || "Test connectivity to Mojang & BMCLAPI"}
        action={
          <Button
            size="sm"
            variant="tonal"
            onClick={async () => {
              const measure = async (url: string) => {
                const start = performance.now();
                try {
                  await fetch(url, { method: "HEAD", mode: "no-cors" });
                  return `${Math.round(performance.now() - start)}ms`;
                } catch {
                  return "err";
                }
              };
              const [mojang, bmcl] = await Promise.all([
                measure("https://launchermeta.mojang.com/mc/game/version_manifest_v2.json"),
                measure("https://bmclapi2.bangbang93.com/mc/game/version_manifest_v2.json"),
              ]);
              setPingResult(`Mojang: ${mojang} · BMCLAPI: ${bmcl}`);
            }}
          >
            Ping
          </Button>
        }
      />
      <OptionRow
        title="Download Cache"
        action={
          <Button
            size="sm"
            variant="outlined"
            onClick={async () => {
              const res = await ConfigService.clearDownloadCache();
              toast({ title: res.message, status: res.status === "success" ? "success" : "error" });
            }}
          >
            Clear Cache
          </Button>
        }
      />
    </Card>
  );
};

const GlobalGameSettings: React.FC = () => {
  const { config, update } = useLauncherConfig();
  const g = config.globalGameConfig;

  return (
    <Card variant="elevated" padding={4}>
      <OptionRow
        title="Auto Memory Allocation"
        action={
          <Switch
            checked={g.performance.autoMemAllocation}
            onChange={(v) => update("globalGameConfig.performance.autoMemAllocation", v)}
          />
        }
      />
      <OptionRow
        title={`Max Memory (${g.performance.maxMemAllocation} MB)`}
        action={
          <div style={{ width: 180 }}>
            <Slider
              min={512}
              max={16384}
              step={256}
              value={g.performance.maxMemAllocation}
              onChange={(v) => update("globalGameConfig.performance.maxMemAllocation", v)}
            />
          </div>
        }
      />
      <OptionRow
        title="Version Isolation"
        action={
          <Switch
            checked={g.versionIsolation}
            onChange={(v) => update("globalGameConfig.versionIsolation", v)}
          />
        }
      />
      <OptionRow
        title="Show Game Log Window"
        action={
          <Switch
            checked={g.displayGameLog}
            onChange={(v) => update("globalGameConfig.displayGameLog", v)}
          />
        }
      />
      <OptionRow
        title="JVM Arguments"
        action={
          <div style={{ width: 260 }}>
            <TextField
              value={g.advanced.jvm.args}
              onChange={(e) => update("globalGameConfig.advanced.jvm.args", e.target.value)}
            />
          </div>
        }
      />
    </Card>
  );
};

const JavaSettings: React.FC = () => {
  const toast = useToast();
  const { config, update, getJavaInfos } = useLauncherConfig();
  const javaInfos = getJavaInfos() || [];

  return (
    <Card variant="elevated" padding={12}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ fontWeight: 600 }}>Detected Java Runtimes ({javaInfos.length})</div>
        <div style={{ display: "flex", gap: 8 }}>
          <Button size="sm" variant="outlined" onClick={() => getJavaInfos(true)}>
            Refresh
          </Button>
          <Button
            size="sm"
            variant="tonal"
            onClick={async () => {
              const selected = await open({ multiple: false });
              if (typeof selected === "string") {
                const res = await ConfigService.validateJava(selected);
                if (res.status === "success") {
                  update("extraJavaPaths", [...(config.extraJavaPaths || []), selected]);
                  getJavaInfos(true);
                } else {
                  toast({ title: res.message, description: res.details, status: "error" });
                }
              }
            }}
          >
            Add Java
          </Button>
        </div>
      </div>
      {javaInfos.map((j) => (
        <OptionRow
          key={j.execPath}
          title={`Java ${j.majorVersion}`}
          description={j.execPath}
          action={<Tag tone="secondary">{j.arch}</Tag>}
        />
      ))}
    </Card>
  );
};

const ExtensionSettings: React.FC = () => {
  const toast = useToast();
  const { config, update } = useLauncherConfig();
  const { extensionList } = useExtensionHost();

  return (
    <Card variant="elevated" padding={12}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ fontWeight: 600 }}>Extensions ({extensionList?.length || 0})</div>
        <Button
          size="sm"
          variant="tonal"
          onClick={async () => {
            const selected = await open({ multiple: false, filters: [{ name: "Lumina Extension", extensions: ["luminax"] }] });
            if (typeof selected === "string") {
              const res = await ExtensionService.addExtension(selected);
              toast({ title: res.message, status: res.status === "success" ? "success" : "error" });
            }
          }}
        >
          Import .luminax
        </Button>
      </div>
      {(extensionList || []).map((ext) => {
        const enabled = config.extension.enabled.includes(ext.identifier);
        return (
          <OptionRow
            key={ext.identifier}
            title={ext.name}
            description={ext.version}
            action={
              <Switch
                checked={enabled}
                onChange={(next) => {
                  const list = next
                    ? [...config.extension.enabled, ext.identifier]
                    : config.extension.enabled.filter((id) => id !== ext.identifier);
                  update("extension.enabled", list);
                }}
              />
            }
          />
        );
      })}
    </Card>
  );
};

const AboutSettings: React.FC = () => {
  const { config } = useLauncherConfig();
  return (
    <Card variant="elevated" padding={16}>
      <div style={{ fontSize: 16, fontWeight: 700 }}>晴屿启动器 · Lumina Launcher v2.0.0</div>
      <p className="secondary-text" style={{ margin: "8px 0", fontSize: 13 }}>
        {config.basicInfo.osType} ({config.basicInfo.arch}) · Built with Tauri 2 (Rust), Vite 6, React 19, and Material Design 3.
      </p>
      <p className="secondary-text" style={{ margin: "0 0 12px", fontSize: 12.5 }}>
        Licensed under GNU General Public License v3.0 (GPL-3.0). Inspired by SJMCL (GPL-3.0), HMCL (GPL-3.0), and PCL2.
      </p>
      <Button
        size="sm"
        variant="tonal"
        onClick={async () => {
          const dir = await appLogDir();
          await openPath(dir);
        }}
      >
        Open Log Directory
      </Button>
    </Card>
  );
};

export const SettingsRoutes: React.FC = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const nav = [
    { path: "/settings/general", label: t("SettingsLayout.general", { defaultValue: "General" }), icon: <LuSettings size={15} /> },
    { path: "/settings/appearance", label: t("SettingsLayout.appearance", { defaultValue: "Appearance" }), icon: <LuPalette size={15} /> },
    { path: "/settings/download", label: t("SettingsLayout.download", { defaultValue: "Download" }), icon: <LuDownload size={15} /> },
    { path: "/settings/global-game", label: t("SettingsLayout.globalGame", { defaultValue: "Game" }), icon: <LuGamepad2 size={15} /> },
    { path: "/settings/java", label: "Java", icon: <LuCpu size={15} /> },
    { path: "/settings/extension", label: t("SettingsLayout.extension", { defaultValue: "Extensions" }), icon: <LuPuzzle size={15} /> },
    { path: "/settings/about", label: t("SettingsLayout.about", { defaultValue: "About" }), icon: <LuInfo size={15} /> },
  ];

  return (
    <div
      className="content-full-y"
      style={{
        maxWidth: 1040,
        margin: "0 auto",
        display: "grid",
        gridTemplateColumns: "210px 1fr",
        gap: 16,
        height: "100%",
      }}
    >
      <Card variant="glass" padding={10} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {nav.map((item) => {
          const active = location.pathname.startsWith(item.path);
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => navigate(item.path)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                height: 38,
                padding: "0 14px",
                borderRadius: "var(--md-sys-shape-corner-full)",
                border: "none",
                cursor: "pointer",
                fontSize: 13.5,
                fontWeight: active ? 600 : 500,
                backgroundColor: active ? "var(--md-sys-color-secondary-container)" : "transparent",
                color: active
                  ? "var(--md-sys-color-on-secondary-container)"
                  : "var(--md-sys-color-on-surface-variant)",
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </Card>

      <Card variant="glass" padding={16} style={{ overflowY: "auto" }}>
        <Routes>
          <Route index element={<GeneralSettings />} />
          <Route path="general" element={<GeneralSettings />} />
          <Route path="appearance" element={<AppearanceSettings />} />
          <Route path="download" element={<DownloadSettings />} />
          <Route path="global-game" element={<GlobalGameSettings />} />
          <Route path="java" element={<JavaSettings />} />
          <Route path="extension" element={<ExtensionSettings />} />
          <Route path="about" element={<AboutSettings />} />
          <Route path="*" element={<GeneralSettings />} />
        </Routes>
      </Card>
    </div>
  );
};
