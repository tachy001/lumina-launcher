import { appLogDir, basename } from "@tauri-apps/api/path";
import { open } from "@tauri-apps/plugin-dialog";
import { openPath } from "@tauri-apps/plugin-opener";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  LuCpu,
  LuDownload,
  LuFolderPlus,
  LuGamepad2,
  LuInfo,
  LuPalette,
  LuPuzzle,
  LuSettings,
  LuTrash2,
} from "react-icons/lu";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useLauncherConfig } from "@/contexts/config";
import { useExtensionHost } from "@/contexts/extension/host";
import { useGlobalData } from "@/contexts/global-data";
import { useToast } from "@/contexts/toast";
import { getWallpaperPrefs, WALLPAPER_PREFS_EVENT } from "@/features/shell/AppShell";
import { localeResources } from "@/locales";
import { ConfigService } from "@/services/config";
import { ExtensionService } from "@/services/extension";
import {
  Button,
  Card,
  CircularProgress,
  Dialog,
  EmptyState,
  IconButton,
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
        title={t("LuminaUI.settings.general.language")}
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
        title={t("LuminaUI.settings.general.discoverMode")}
        action={
          <SegmentedButton
            value={config.general.functionality.discoverPage}
            onChange={(v) => update("general.functionality.discoverPage", v)}
            options={[
              { value: "on", label: t("LuminaUI.settings.general.discoverOn") },
              { value: "search-only", label: t("LuminaUI.settings.general.discoverSearch") },
              { value: "off", label: t("LuminaUI.settings.general.discoverOff") },
            ]}
          />
        }
      />
      <OptionRow
        title={t("LuminaUI.settings.general.autoDownloadJava")}
        action={
          <Switch
            checked={config.general.functionality.autoDownloadJava}
            onChange={(v) => update("general.functionality.autoDownloadJava", v)}
          />
        }
      />
      <OptionRow
        title={t("LuminaUI.settings.general.checkUpdate")}
        action={
          <Button
            size="sm"
            variant="tonal"
            onClick={async () => {
              const info = await handleCheckLauncherUpdate();
              toast({
                title: info.version
                  ? t("LuminaUI.settings.general.latestVersion", { version: info.version })
                  : t("LuminaUI.settings.general.upToDate"),
                status: "info",
              });
            }}
          >
            {t("LuminaUI.settings.general.checkNow")}
          </Button>
        }
      />
      <OptionRow
        title={t("LuminaUI.settings.general.configFile")}
        action={
          <div style={{ display: "flex", gap: 8 }}>
            <Button size="sm" variant="outlined" onClick={() => ConfigService.revealLauncherConfig()}>
              {t("LuminaUI.settings.general.revealFile")}
            </Button>
            <Button size="sm" variant="danger" onClick={() => ConfigService.resetLauncherConfig()}>
              {t("LuminaUI.settings.general.resetConfig")}
            </Button>
          </div>
        }
      />
    </Card>
  );
};

const BUILT_IN_WALLPAPERS = [
  { id: "%built-in:Horizon", nameKey: "LuminaUI.settings.appearance.wpHorizon", thumb: "/images/backgrounds/Horizon-thumbnail.jpg" },
  { id: "%built-in:Aurora", nameKey: "LuminaUI.settings.appearance.wpAurora", thumb: "/images/backgrounds/Aurora-thumbnail.jpg" },
  { id: "%built-in:CloudIsles", nameKey: "LuminaUI.settings.appearance.wpCloudIsles", thumb: "/images/backgrounds/CloudIsles-thumbnail.jpg" },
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
            {t("LuminaUI.settings.appearance.wallpaperGallery")}
          </div>
          <Button
            size="sm"
            variant="tonal"
            onClick={async () => {
              const selected = await open({
                multiple: false,
                filters: [{ name: t("LuminaUI.settings.appearance.imageFilter"), extensions: ["png", "jpg", "jpeg", "webp"] }],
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
            {t("LuminaUI.settings.appearance.addCustomWallpaper")}
          </Button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
          {BUILT_IN_WALLPAPERS.map((wp) => {
            const active = bg.choice === wp.id || (wp.id === "%built-in:Horizon" && bg.choice === "%built-in:Meadow");
            const label = t(wp.nameKey);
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
                  alt={label}
                  style={{ width: "100%", height: 78, objectFit: "cover", display: "block" }}
                />
                <div style={{ padding: "6px 8px", fontSize: 12, fontWeight: active ? 600 : 500 }}>
                  {label}
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      <Card variant="elevated" padding={4}>
        <OptionRow
          title={t("LuminaUI.settings.appearance.colorMode")}
          action={
            <SegmentedButton
              value={theme.colorMode}
              onChange={(v) => update("appearance.theme.colorMode", v)}
              options={[
                { value: "light", label: t("LuminaUI.settings.appearance.modeLight") },
                { value: "dark", label: t("LuminaUI.settings.appearance.modeDark") },
                { value: "system", label: t("LuminaUI.settings.appearance.modeSystem") },
              ]}
            />
          }
        />
        <OptionRow
          title={t("LuminaUI.settings.appearance.seedColor")}
          action={
            <div style={{ display: "flex", gap: 8 }}>
              {Object.values(M3_SEED_PALETTES).map((p) => {
                const active = (theme.primaryColor || "blue") === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    title={t(`LuminaUI.settings.appearance.seeds.${p.id}`, { defaultValue: p.label })}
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
          title={t("LuminaUI.settings.appearance.wallpaperBlur", { px: bgPrefs.blur })}
          action={
            <div style={{ width: 160 }}>
              <Slider min={0} max={24} value={bgPrefs.blur} onChange={(v) => updateBgPrefs("blur", v)} />
            </div>
          }
        />
        <OptionRow
          title={t("LuminaUI.settings.appearance.tonalScrim", { pct: bgPrefs.scrim })}
          action={
            <div style={{ width: 160 }}>
              <Slider min={0} max={80} value={bgPrefs.scrim} onChange={(v) => updateBgPrefs("scrim", v)} />
            </div>
          }
        />
        <OptionRow
          title={t("LuminaUI.settings.appearance.autoDarken")}
          action={
            <Switch
              checked={bg.autoDarken}
              onChange={(v) => update("appearance.background.autoDarken", v)}
            />
          }
        />
        <OptionRow
          title={t("LuminaUI.settings.appearance.reduceMotion")}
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
  const { t } = useTranslation();
  const toast = useToast();
  const { config, update } = useLauncherConfig();
  const [pingResult, setPingResult] = useState<string>("");

  return (
    <Card variant="elevated" padding={4}>
      <OptionRow
        title={t("LuminaUI.settings.download.sourceStrategy")}
        action={
          <SegmentedButton
            value={config.download.source.strategy}
            onChange={(v) => update("download.source.strategy", v)}
            options={[
              { value: "auto", label: t("LuminaUI.settings.download.sourceAuto") },
              { value: "official", label: t("LuminaUI.settings.download.sourceOfficial") },
              { value: "bmclapi", label: t("LuminaUI.settings.download.sourceBmclapi") },
            ]}
          />
        }
      />
      <OptionRow
        title={t("LuminaUI.settings.download.concurrent", { count: config.download.transmission.concurrentCount })}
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
        title={t("LuminaUI.settings.download.pingTitle")}
        description={pingResult || t("LuminaUI.settings.download.pingDesc")}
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
                  return t("LuminaUI.settings.download.pingErr");
                }
              };
              const [mojang, bmcl] = await Promise.all([
                measure("https://launchermeta.mojang.com/mc/game/version_manifest_v2.json"),
                measure("https://bmclapi2.bangbang93.com/mc/game/version_manifest_v2.json"),
              ]);
              setPingResult(
                `${t("LuminaUI.settings.download.pingOfficial")}: ${mojang} · ${t("LuminaUI.settings.download.pingMirror")}: ${bmcl}`
              );
            }}
          >
            {t("LuminaUI.settings.download.pingBtn")}
          </Button>
        }
      />
      <OptionRow
        title={t("LuminaUI.settings.download.cacheTitle")}
        action={
          <Button
            size="sm"
            variant="outlined"
            onClick={async () => {
              const res = await ConfigService.clearDownloadCache();
              toast({ title: res.message, status: res.status === "success" ? "success" : "error" });
            }}
          >
            {t("LuminaUI.settings.download.clearCache")}
          </Button>
        }
      />
    </Card>
  );
};

const GlobalGameSettings: React.FC = () => {
  const { t } = useTranslation();
  const toast = useToast();
  const { config, update } = useLauncherConfig();
  const { getInstanceList } = useGlobalData();
  const g = config.globalGameConfig;
  const dirs = config.localGameDirectories || [];

  const handleAddGameDir = async () => {
    const selected = await open({ directory: true, multiple: false });
    if (typeof selected !== "string") return;
    const checkRes = await ConfigService.checkGameDirectory(selected);
    if (checkRes.status !== "success") {
      toast({ title: checkRes.message, description: checkRes.details, status: "error" });
      return;
    }
    const finalDir = checkRes.data || selected;
    const baseName = await basename(finalDir);
    const name = baseName === ".minecraft" ? t("LuminaUI.settings.game.defaultDirName") : baseName;
    const uniqueName = dirs.some((d) => d.name === name) ? `${name} (${dirs.length + 1})` : name;
    update("localGameDirectories", [...dirs, { name: uniqueName, dir: finalDir }]);
    getInstanceList(true);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Card variant="elevated" padding={12}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <div style={{ fontWeight: 600 }}>{t("LuminaUI.settings.game.gameDirsTitle")}</div>
          <Button size="sm" variant="tonal" leftIcon={<LuFolderPlus size={14} />} onClick={handleAddGameDir}>
            {t("LuminaUI.settings.game.addGameDir")}
          </Button>
        </div>
        {dirs.length === 0 ? (
          <EmptyState title={t("LuminaUI.settings.game.emptyDirs")} />
        ) : (
          dirs.map((d) => (
            <OptionRow
              key={d.dir}
              title={d.name}
              description={d.dir}
              action={
                <IconButton
                  size="sm"
                  icon={<LuTrash2 size={14} />}
                  label={t("LuminaUI.common.delete")}
                  onClick={() => {
                    update(
                      "localGameDirectories",
                      dirs.filter((item) => item.dir !== d.dir)
                    );
                    getInstanceList(true);
                  }}
                />
              }
            />
          ))
        )}
      </Card>

      <Card variant="elevated" padding={4}>
      <OptionRow
        title={t("LuminaUI.settings.game.autoMemory")}
        action={
          <Switch
            checked={g.performance.autoMemAllocation}
            onChange={(v) => update("globalGameConfig.performance.autoMemAllocation", v)}
          />
        }
      />
      <OptionRow
        title={t("LuminaUI.settings.game.maxMemory", { mb: g.performance.maxMemAllocation })}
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
        title={t("LuminaUI.settings.game.versionIsolation")}
        action={
          <Switch
            checked={g.versionIsolation}
            onChange={(v) => update("globalGameConfig.versionIsolation", v)}
          />
        }
      />
      <OptionRow
        title={t("LuminaUI.settings.game.showGameLog")}
        action={
          <Switch
            checked={g.displayGameLog}
            onChange={(v) => update("globalGameConfig.displayGameLog", v)}
          />
        }
      />
      <OptionRow
        title={t("LuminaUI.settings.game.jvmArgs")}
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
    </div>
  );
};

const JavaSettings: React.FC = () => {
  const { t } = useTranslation();
  const toast = useToast();
  const navigate = useNavigate();
  const { config, update, getJavaInfos } = useLauncherConfig();
  const javaInfos = getJavaInfos() || [];
  const extraPaths = config.extraJavaPaths || [];
  const [mojangOpen, setMojangOpen] = useState(false);
  const [mojangVersions, setMojangVersions] = useState<string[]>([]);
  const [loadingMojang, setLoadingMojang] = useState(false);

  const openMojangDialog = async () => {
    setMojangOpen(true);
    setLoadingMojang(true);
    try {
      const res = await ConfigService.fetchMojangJavaVersions();
      if (res.status === "success") {
        setMojangVersions(res.data || []);
      } else {
        toast({ title: res.message, description: res.details, status: "error" });
      }
    } finally {
      setLoadingMojang(false);
    }
  };

  return (
    <Card variant="elevated" padding={12}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, gap: 8, flexWrap: "wrap" }}>
        <div style={{ fontWeight: 600 }}>
          {t("LuminaUI.settings.java.detectedTitle", { count: javaInfos.length })}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button size="sm" variant="outlined" onClick={() => getJavaInfos(true)}>
            {t("LuminaUI.common.refresh")}
          </Button>
          <Button size="sm" variant="tonal" leftIcon={<LuDownload size={14} />} onClick={openMojangDialog}>
            {t("LuminaUI.settings.java.downloadMojangJava")}
          </Button>
          <Button
            size="sm"
            variant="tonal"
            onClick={async () => {
              const selected = await open({ multiple: false });
              if (typeof selected === "string") {
                const res = await ConfigService.validateJava(selected);
                if (res.status === "success") {
                  update("extraJavaPaths", [...extraPaths, selected]);
                  getJavaInfos(true);
                } else {
                  toast({ title: res.message, description: res.details, status: "error" });
                }
              }
            }}
          >
            {t("LuminaUI.settings.java.addJava")}
          </Button>
        </div>
      </div>
      {javaInfos.map((j) => {
        const isExtra = extraPaths.includes(j.execPath);
        return (
          <OptionRow
            key={j.execPath}
            title={`Java ${j.majorVersion}`}
            description={j.execPath}
            action={
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Tag tone="secondary">{j.arch}</Tag>
                {isExtra && (
                  <IconButton
                    size="sm"
                    icon={<LuTrash2 size={14} />}
                    label={t("LuminaUI.settings.java.removeExtraJava")}
                    onClick={() => {
                      update(
                        "extraJavaPaths",
                        extraPaths.filter((p) => p !== j.execPath)
                      );
                      getJavaInfos(true);
                    }}
                  />
                )}
              </div>
            }
          />
        );
      })}

      <Dialog
        open={mojangOpen}
        onClose={() => setMojangOpen(false)}
        title={t("LuminaUI.settings.java.mojangJavaTitle")}
      >
        {loadingMojang ? (
          <div style={{ display: "flex", justifyContent: "center", padding: 20 }}>
            <CircularProgress size={24} />
          </div>
        ) : mojangVersions.length === 0 ? (
          <EmptyState title={t("LuminaUI.settings.java.noMojangJava")} />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {mojangVersions.map((ver) => (
              <Card key={ver} variant="outlined" padding={10}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontWeight: 600 }}>Java {ver}</span>
                  <Button
                    size="sm"
                    variant="tonal"
                    onClick={async () => {
                      const res = await ConfigService.downloadMojangJava(ver);
                      if (res.status === "success") {
                        toast({ title: t("LuminaUI.downloads.added"), status: "success" });
                        setMojangOpen(false);
                        navigate("/downloads");
                      } else {
                        toast({ title: res.message, description: res.details, status: "error" });
                      }
                    }}
                  >
                    {t("LuminaUI.settings.java.downloadBtn")}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Dialog>
    </Card>
  );
};

const ExtensionSettings: React.FC = () => {
  const { t } = useTranslation();
  const toast = useToast();
  const { config, update } = useLauncherConfig();
  const { extensionList } = useExtensionHost();

  return (
    <Card variant="elevated" padding={12}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ fontWeight: 600 }}>
          {t("LuminaUI.settings.extension.title", { count: extensionList?.length || 0 })}
        </div>
        <Button
          size="sm"
          variant="tonal"
          onClick={async () => {
            const selected = await open({
              multiple: false,
              filters: [{ name: t("LuminaUI.settings.extension.filterName"), extensions: ["luminax"] }],
            });
            if (typeof selected === "string") {
              const res = await ExtensionService.addExtension(selected);
              toast({ title: res.message, status: res.status === "success" ? "success" : "error" });
            }
          }}
        >
          {t("LuminaUI.settings.extension.importBtn")}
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
  const { t } = useTranslation();
  const { config } = useLauncherConfig();
  return (
    <Card variant="elevated" padding={16}>
      <div style={{ fontSize: 16, fontWeight: 700 }}>晴屿启动器 · Lumina Launcher v2.0.0</div>
      <p className="secondary-text" style={{ margin: "8px 0", fontSize: 13 }}>
        {t("LuminaUI.settings.about.subtitle", {
          os: config.basicInfo.osType,
          arch: config.basicInfo.arch,
        })}
      </p>
      <p className="secondary-text" style={{ margin: "0 0 12px", fontSize: 12.5 }}>
        {t("LuminaUI.settings.about.license")}
      </p>
      <Button
        size="sm"
        variant="tonal"
        onClick={async () => {
          const dir = await appLogDir();
          await openPath(dir);
        }}
      >
        {t("LuminaUI.settings.about.openLogDir")}
      </Button>
    </Card>
  );
};

export const SettingsRoutes: React.FC = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const nav = [
    { path: "/settings/general", label: t("LuminaUI.settings.nav.general"), icon: <LuSettings size={15} /> },
    { path: "/settings/appearance", label: t("LuminaUI.settings.nav.appearance"), icon: <LuPalette size={15} /> },
    { path: "/settings/download", label: t("LuminaUI.settings.nav.download"), icon: <LuDownload size={15} /> },
    { path: "/settings/global-game", label: t("LuminaUI.settings.nav.game"), icon: <LuGamepad2 size={15} /> },
    { path: "/settings/java", label: t("LuminaUI.settings.nav.java"), icon: <LuCpu size={15} /> },
    { path: "/settings/extension", label: t("LuminaUI.settings.nav.extension"), icon: <LuPuzzle size={15} /> },
    { path: "/settings/about", label: t("LuminaUI.settings.nav.about"), icon: <LuInfo size={15} /> },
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
          <Route index element={<Navigate to="general" replace />} />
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
