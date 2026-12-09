import { open } from "@tauri-apps/plugin-dialog";
import { openPath } from "@tauri-apps/plugin-opener";
import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  LuArrowLeft,
  LuBox,
  LuFolderOpen,
  LuPencil,
  LuPlay,
  LuPlus,
  LuSearch,
  LuSettings,
  LuStar,
  LuTrash2,
} from "react-icons/lu";
import { Route, Routes, useNavigate, useParams } from "react-router-dom";
import { useLauncherConfig } from "@/contexts/config";
import { useGlobalData, useGlobalDataDispatch } from "@/contexts/global-data";
import { InstanceContext, InstanceContextProvider } from "@/contexts/instance";
import { useSharedModals } from "@/contexts/shared-modal";
import { useToast } from "@/contexts/toast";
import { InstanceSubdirType, ModLoaderType } from "@/enums/instance";
import {
  LocalModInfo,
  ResourcePackInfo,
  ScreenshotInfo,
  ShaderPackInfo,
} from "@/models/instance/misc";
import { WorldInfo } from "@/models/instance/world";
import {
  defaultModLoaderResourceInfo,
  GameClientResourceInfo,
  ModLoaderResourceInfo,
} from "@/models/resource";
import { InstanceService } from "@/services/instance";
import { ResourceService } from "@/services/resource";
import {
  Button,
  Card,
  Checkbox,
  Chip,
  Dialog,
  EmptyState,
  IconButton,
  LoaderIcon,
  OptionRow,
  Select,
  Slider,
  Switch,
  Tabs,
  Tag,
  TextField,
} from "@/ui";

export const InstancesListPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const { update } = useLauncherConfig();
  const { selectedInstance, getInstanceList } = useGlobalData();
  const { setInstanceList } = useGlobalDataDispatch();
  const { openSharedModal } = useSharedModals();
  const [search, setSearch] = useState("");
  const [starredOnly, setStarredOnly] = useState(false);
  const [renameTarget, setRenameTarget] = useState<{ id: string; name: string } | null>(null);

  const instances = getInstanceList() || [];
  const filtered = useMemo(
    () =>
      instances.filter((item) => {
        if (starredOnly && !item.starred) return false;
        if (search.trim() && !item.name.toLowerCase().includes(search.trim().toLowerCase())) {
          return false;
        }
        return true;
      }),
    [instances, search, starredOnly]
  );

  const refreshInstances = () => {
    InstanceService.retrieveInstanceList().then((res) => {
      if (res.status === "success") setInstanceList(res.data);
    });
  };

  return (
    <div className="content-full-y" style={{ maxWidth: 1080, margin: "0 auto" }}>
      <Card variant="glass" padding={18} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 240 }}>
            <TextField
              leadingIcon={<LuSearch size={15} />}
              placeholder={t("LuminaUI.instances.searchPlaceholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Chip
              selected={starredOnly}
              icon={<LuStar size={13} />}
              onClick={() => setStarredOnly((v) => !v)}
            >
              {t("LuminaUI.instances.starred")}
            </Chip>
          </div>
          <Button leftIcon={<LuPlus size={15} />} onClick={() => navigate("/instances/add-import")}>
            {t("InstancesLayout.top.add")}
          </Button>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<LuBox />}
            title={t("LaunchPage.Text.noSelectedGame")}
            action={
              <Button onClick={() => navigate("/instances/add-import")}>
                {t("InstancesLayout.top.add")}
              </Button>
            }
          />
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
            {filtered.map((inst) => {
              const isSelected = inst.id === selectedInstance?.id;
              const hasLoader = inst.modLoader.loaderType !== ModLoaderType.Unknown;
              return (
                <Card
                  key={inst.id}
                  variant={isSelected ? "filled" : "elevated"}
                  interactive
                  padding={14}
                  onClick={() => update("states.shared.selectedInstanceId", inst.id)}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 10,
                    borderColor: isSelected ? "var(--md-sys-color-primary)" : undefined,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
                    <div style={{ display: "flex", gap: 10, minWidth: 0, flex: 1 }}>
                      <LoaderIcon
                        loaderType={inst.modLoader.loaderType}
                        optifine={Boolean(inst.optifine)}
                        size={40}
                      />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div className="ellipsis-text" style={{ fontWeight: 600, fontSize: 14.5 }}>
                          {inst.name}
                        </div>
                        <div style={{ display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
                          <Tag tone="primary">{inst.version}</Tag>
                          {hasLoader && (
                            <Tag tone="secondary">
                              {inst.modLoader.loaderType}
                              {inst.modLoader.version ? ` ${inst.modLoader.version}` : ""}
                            </Tag>
                          )}
                          {inst.optifine && <Tag tone="neutral">OptiFine</Tag>}
                        </div>
                      </div>
                    </div>
                    <IconButton
                      size="sm"
                      icon={<LuStar size={14} />}
                      label={t("LuminaUI.instances.starTip")}
                      onClick={(e) => {
                        e.stopPropagation();
                        InstanceService.updateInstanceConfig(inst.id, "starred", !inst.starred).then(
                          refreshInstances
                        );
                      }}
                    />
                  </div>

                  <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 4 }}>
                    <IconButton
                      size="sm"
                      icon={<LuFolderOpen size={14} />}
                      label={t("LuminaUI.common.openFolder")}
                      onClick={async (e) => {
                        e.stopPropagation();
                        const res = await InstanceService.retrieveInstanceSubdirPath(
                          inst.id,
                          InstanceSubdirType.Root
                        );
                        if (res.status === "success") await openPath(res.data);
                      }}
                    />
                    <IconButton
                      size="sm"
                      icon={<LuPencil size={14} />}
                      label={t("LuminaUI.common.rename")}
                      onClick={(e) => {
                        e.stopPropagation();
                        setRenameTarget({ id: inst.id, name: inst.name });
                      }}
                    />
                    <IconButton
                      size="sm"
                      icon={<LuSettings size={14} />}
                      label={t("LuminaUI.common.details")}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/instances/details/${inst.id}/overview`);
                      }}
                    />
                    <IconButton
                      size="sm"
                      icon={<LuTrash2 size={14} />}
                      label={t("LuminaUI.common.delete")}
                      onClick={(e) => {
                        e.stopPropagation();
                        InstanceService.deleteInstance(inst.id).then(refreshInstances);
                      }}
                    />
                    <Button
                      size="sm"
                      variant="tonal"
                      leftIcon={<LuPlay size={13} />}
                      onClick={(e) => {
                        e.stopPropagation();
                        openSharedModal("launch", { instanceId: inst.id });
                      }}
                    >
                      {t("LaunchPage.button.launch")}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </Card>

      <Dialog
        open={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        title={t("LuminaUI.instances.renameTitle")}
        footer={
          <>
            <Button variant="outlined" onClick={() => setRenameTarget(null)}>
              {t("LuminaUI.common.cancel")}
            </Button>
            <Button
              onClick={async () => {
                if (!renameTarget || !renameTarget.name.trim()) return;
                const res = await InstanceService.renameInstance(
                  renameTarget.id,
                  renameTarget.name.trim()
                );
                if (res.status === "success") {
                  toast({ title: res.message, status: "success" });
                  setRenameTarget(null);
                  refreshInstances();
                } else {
                  toast({ title: res.message, description: res.details, status: "error" });
                }
              }}
            >
              {t("LuminaUI.common.confirm")}
            </Button>
          </>
        }
      >
        <TextField
          value={renameTarget?.name || ""}
          onChange={(e) =>
            setRenameTarget((prev) => (prev ? { ...prev, name: e.target.value } : null))
          }
        />
      </Dialog>
    </div>
  );
};

export const AddImportInstancePage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const { config } = useLauncherConfig();
  const { getGameVersionList } = useGlobalData();

  const [tab, setTab] = useState("install");
  const [allVersions, setAllVersions] = useState<GameClientResourceInfo[]>([]);
  const [gameType, setGameType] = useState("release");
  const [selectedGame, setSelectedGame] = useState<GameClientResourceInfo | null>(null);
  const [loaderType, setLoaderType] = useState<ModLoaderType>(ModLoaderType.Unknown);
  const [loaderVersions, setLoaderVersions] = useState<ModLoaderResourceInfo[]>([]);
  const [selectedLoader, setSelectedLoader] = useState<ModLoaderResourceInfo>(
    defaultModLoaderResourceInfo
  );
  const [installFabricApi, setInstallFabricApi] = useState(true);
  const [instanceName, setInstanceName] = useState("");
  const [modpackPath, setModpackPath] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getGameVersionList().then((list) => {
      if (Array.isArray(list)) {
        setAllVersions(list);
        const firstRelease = list.find((v) => v.gameType === "release") || list[0];
        if (firstRelease) setSelectedGame(firstRelease);
      }
    });
  }, [getGameVersionList]);

  useEffect(() => {
    if (!selectedGame || loaderType === ModLoaderType.Unknown) {
      setLoaderVersions([]);
      setSelectedLoader(defaultModLoaderResourceInfo);
      return;
    }
    ResourceService.fetchModLoaderVersionList(selectedGame.id, loaderType).then((res) => {
      if (res.status === "success" && res.data.length > 0) {
        setLoaderVersions(res.data);
        setSelectedLoader(res.data[0]);
      } else {
        setLoaderVersions([]);
        setSelectedLoader(defaultModLoaderResourceInfo);
      }
    });
  }, [selectedGame, loaderType]);

  const filteredVersions = useMemo(
    () => allVersions.filter((v) => v.gameType === gameType).slice(0, 40),
    [allVersions, gameType]
  );

  const directory = config.localGameDirectories[0] || { name: "Default", dir: "" };

  const handleInstall = async () => {
    if (!selectedGame) return;
    setSubmitting(true);
    try {
      const finalName = instanceName.trim() || selectedGame.id;
      const res = await InstanceService.createInstance(
        directory,
        finalName,
        "",
        "/images/icons/GrassBlock.png",
        selectedGame,
        loaderType === ModLoaderType.Unknown ? defaultModLoaderResourceInfo : selectedLoader,
        undefined,
        undefined,
        loaderType === ModLoaderType.Fabric ? installFabricApi : false
      );
      if (res.status === "success") {
        toast({ title: res.message, status: "success" });
        navigate("/downloads");
      } else {
        toast({ title: res.message, description: res.details, status: "error" });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleImportModpack = async () => {
    if (!modpackPath) return;
    setSubmitting(true);
    try {
      const name = instanceName.trim() || t("LuminaUI.instances.defaultImportedName");
      const res = await InstanceService.createInstance(
        directory,
        name,
        "",
        "/images/icons/CraftingTable.png",
        { id: "", gameType: "release", releaseTime: "", url: "" },
        defaultModLoaderResourceInfo,
        undefined,
        modpackPath
      );
      if (res.status === "success") {
        toast({ title: res.message, status: "success" });
        navigate("/downloads");
      } else {
        toast({ title: res.message, description: res.details, status: "error" });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="content-full-y" style={{ maxWidth: 880, margin: "0 auto" }}>
      <Card variant="glass" padding={20} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <IconButton icon={<LuArrowLeft size={16} />} label={t("LuminaUI.common.back")} onClick={() => navigate("/instances/list")} />
            <div style={{ fontSize: 18, fontWeight: 600 }}>{t("InstancesLayout.top.add")}</div>
          </div>
          <Tabs
            activeKey={tab}
            onChange={setTab}
            tabs={[
              { key: "install", label: t("LuminaUI.instances.tabNew") },
              { key: "import", label: t("LuminaUI.instances.tabImport") },
            ]}
          />
        </div>

        <TextField
          label={t("LuminaUI.instances.instanceName")}
          placeholder={selectedGame?.id || t("LuminaUI.instances.instanceNamePlaceholder")}
          value={instanceName}
          onChange={(e) => setInstanceName(e.target.value)}
        />

        {tab === "install" ? (
          <>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {[
                { key: "release", label: t("LuminaUI.instances.typeRelease") },
                { key: "snapshot", label: t("LuminaUI.instances.typeSnapshot") },
                { key: "old_beta", label: t("LuminaUI.instances.typeOldBeta") },
                { key: "old_alpha", label: t("LuminaUI.instances.typeOldAlpha") },
              ].map((item) => (
                <Chip key={item.key} selected={gameType === item.key} onClick={() => setGameType(item.key)}>
                  {item.label}
                </Chip>
              ))}
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, maxHeight: 170, overflowY: "auto" }}>
              {filteredVersions.map((ver) => (
                <Chip
                  key={ver.id}
                  selected={selectedGame?.id === ver.id}
                  onClick={() => setSelectedGame(ver)}
                >
                  {ver.id}
                </Chip>
              ))}
            </div>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              {[
                ModLoaderType.Unknown,
                ModLoaderType.Fabric,
                ModLoaderType.Forge,
                ModLoaderType.NeoForge,
                ModLoaderType.Quilt,
              ].map((lt) => (
                <Chip key={lt} selected={loaderType === lt} onClick={() => setLoaderType(lt)}>
                  {lt === ModLoaderType.Unknown ? t("LuminaUI.instances.vanilla") : lt}
                </Chip>
              ))}
            </div>

            {loaderType !== ModLoaderType.Unknown && loaderVersions.length > 0 && (
              <Select
                label={t("LuminaUI.instances.loaderVersion", { loader: loaderType })}
                value={selectedLoader.version}
                onChange={(ver) => {
                  const found = loaderVersions.find((v) => v.version === ver);
                  if (found) setSelectedLoader(found);
                }}
                options={loaderVersions.slice(0, 25).map((v) => ({
                  value: v.version,
                  label: v.stable ? `${v.version} (${t("LuminaUI.instances.recommended")})` : v.version,
                }))}
              />
            )}

            {loaderType === ModLoaderType.Fabric && (
              <Checkbox
                checked={installFabricApi}
                onChange={setInstallFabricApi}
                label={t("LuminaUI.instances.autoFabricApi")}
              />
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <Button variant="outlined" onClick={() => navigate("/instances/list")}>
                {t("LuminaUI.common.cancel")}
              </Button>
              <Button loading={submitting} disabled={!selectedGame} onClick={handleInstall}>
                {t("LuminaUI.common.install")}
              </Button>
            </div>
          </>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <Button
                variant="tonal"
                onClick={async () => {
                  const selected = await open({
                    multiple: false,
                    filters: [{ name: t("LuminaUI.instances.modpackFilter"), extensions: ["mrpack", "zip"] }],
                  });
                  if (typeof selected === "string") setModpackPath(selected);
                }}
              >
                {t("LuminaUI.instances.selectModpack")}
              </Button>
              <span className="secondary-text ellipsis-text" style={{ fontSize: 12.5 }}>
                {modpackPath || t("LuminaUI.instances.noFileSelected")}
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <Button variant="outlined" onClick={() => navigate("/instances/list")}>
                {t("LuminaUI.common.cancel")}
              </Button>
              <Button loading={submitting} disabled={!modpackPath} onClick={handleImportModpack}>
                {t("LuminaUI.common.import")}
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

const InstanceDetailsShell: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { getJavaInfos } = useLauncherConfig();
  const instanceCtx = React.useContext(InstanceContext);
  const summary = instanceCtx?.summary;
  const gameConfig = instanceCtx?.gameConfig;
  const openInstanceSubdir = instanceCtx?.openInstanceSubdir;
  const { openSharedModal } = useSharedModals();

  const [tab, setTab] = useState("overview");
  const [mods, setMods] = useState<LocalModInfo[]>([]);
  const [worlds, setWorlds] = useState<WorldInfo[]>([]);
  const [resourcePacks, setResourcePacks] = useState<ResourcePackInfo[]>([]);
  const [shaderPacks, setShaderPacks] = useState<ShaderPackInfo[]>([]);
  const [screenshots, setScreenshots] = useState<ScreenshotInfo[]>([]);

  useEffect(() => {
    if (!instanceCtx) return;
    if (tab === "mods") {
      instanceCtx.getLocalModList().then((res) => Array.isArray(res) && setMods(res));
    } else if (tab === "worlds") {
      instanceCtx.getWorldList().then((res) => Array.isArray(res) && setWorlds(res));
    } else if (tab === "resourcepacks") {
      instanceCtx.getResourcePackList().then((res) => Array.isArray(res) && setResourcePacks(res));
    } else if (tab === "shaderpacks") {
      instanceCtx.getShaderPackList().then((res) => Array.isArray(res) && setShaderPacks(res));
    } else if (tab === "screenshots") {
      instanceCtx.getScreenshotList().then((res) => Array.isArray(res) && setScreenshots(res));
    }
  }, [tab, instanceCtx]);

  const javaInfos = getJavaInfos() || [];

  return (
    <div className="content-full-y" style={{ maxWidth: 1040, margin: "0 auto" }}>
      <Card variant="glass" padding={18} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <IconButton icon={<LuArrowLeft size={16} />} label={t("LuminaUI.common.back")} onClick={() => navigate("/instances/list")} />
            <div>
              <div style={{ fontSize: 17, fontWeight: 600 }}>{summary?.name || id}</div>
              <div className="secondary-text" style={{ fontSize: 12 }}>
                {summary?.version}{" "}
                {summary?.modLoader.loaderType !== ModLoaderType.Unknown
                  ? `· ${summary?.modLoader.loaderType} ${summary?.modLoader.version || ""}`
                  : ""}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <Button
              size="sm"
              variant="outlined"
              leftIcon={<LuFolderOpen size={14} />}
              onClick={() => openInstanceSubdir?.(InstanceSubdirType.Root)}
            >
              {t("LuminaUI.common.openFolder")}
            </Button>
            <Button
              size="sm"
              leftIcon={<LuPlay size={14} />}
              onClick={() => id && openSharedModal("launch", { instanceId: id })}
            >
              {t("LaunchPage.button.launch")}
            </Button>
          </div>
        </div>

        <Tabs
          activeKey={tab}
          onChange={(k) => {
            setTab(k);
            navigate(`/instances/details/${id}/${k}`);
          }}
          tabs={[
            { key: "overview", label: t("LuminaUI.instances.tabs.overview") },
            { key: "mods", label: t("LuminaUI.instances.tabs.mods") },
            { key: "worlds", label: t("LuminaUI.instances.tabs.worlds") },
            { key: "resourcepacks", label: t("LuminaUI.instances.tabs.resourcepacks") },
            { key: "shaderpacks", label: t("LuminaUI.instances.tabs.shaderpacks") },
            { key: "screenshots", label: t("LuminaUI.instances.tabs.screenshots") },
            { key: "settings", label: t("LuminaUI.instances.tabs.settings") },
          ]}
        />

        {tab === "overview" && (
          <Card variant="elevated" padding={8}>
            <OptionRow title={t("LuminaUI.instances.mcVersion")} description={summary?.version} />
            <OptionRow title={t("LuminaUI.instances.modLoader")} description={`${summary?.modLoader.loaderType} ${summary?.modLoader.version || ""}`} />
            <OptionRow
              title={t("LuminaUI.instances.modsDir")}
              action={
                <Button size="sm" variant="tonal" onClick={() => openInstanceSubdir?.(InstanceSubdirType.Mods)}>
                  {t("LuminaUI.instances.openMods")}
                </Button>
              }
            />
          </Card>
        )}

        {tab === "mods" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Button
                size="sm"
                variant="tonal"
                onClick={() =>
                  instanceCtx?.handleImportResources({
                    filterName: t("LuminaUI.instances.modJarFilter"),
                    filterExt: ["jar"],
                    tgtDirType: InstanceSubdirType.Mods,
                    multiple: true,
                    onSuccessCallback: () =>
                      instanceCtx.getLocalModList(true).then((r) => Array.isArray(r) && setMods(r)),
                  })
                }
              >
                {t("LuminaUI.instances.importJar")}
              </Button>
              <Button size="sm" variant="outlined" onClick={() => navigate("/discover")}>
                {t("LuminaUI.instances.downloadMods")}
              </Button>
            </div>
            {mods.length === 0 ? (
              <EmptyState title={t("LuminaUI.instances.emptyMods")} />
            ) : (
              mods.map((mod) => (
                <Card key={mod.filePath} variant="elevated" padding={10}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                    <div style={{ minWidth: 0 }}>
                      <div className="ellipsis-text" style={{ fontWeight: 600, fontSize: 13.5 }}>
                        {mod.translatedName || mod.name}
                      </div>
                      <div className="secondary-text ellipsis-text" style={{ fontSize: 11.5 }}>
                        {mod.version} · {mod.fileName}
                      </div>
                    </div>
                    <Switch
                      checked={mod.enabled}
                      onChange={async (next) => {
                        await InstanceService.toggleModByExtension(mod.filePath, next);
                        const updated = await instanceCtx?.getLocalModList(true);
                        if (Array.isArray(updated)) setMods(updated);
                      }}
                    />
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {tab === "worlds" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {worlds.length === 0 ? (
              <EmptyState title={t("LuminaUI.instances.emptyWorlds")} />
            ) : (
              worlds.map((w, idx) => (
                <Card key={w.name || idx} variant="elevated" padding={12}>
                  <div style={{ fontWeight: 600 }}>{w.name}</div>
                </Card>
              ))
            )}
          </div>
        )}

        {tab === "resourcepacks" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {resourcePacks.length === 0 ? (
              <EmptyState title={t("LuminaUI.instances.emptyResourcePacks")} />
            ) : (
              resourcePacks.map((rp) => (
                <Card key={rp.filePath} variant="elevated" padding={12}>
                  <div style={{ fontWeight: 600 }}>{rp.name}</div>
                </Card>
              ))
            )}
          </div>
        )}

        {tab === "shaderpacks" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {shaderPacks.length === 0 ? (
              <EmptyState title={t("LuminaUI.instances.emptyShaderPacks")} />
            ) : (
              shaderPacks.map((sp) => (
                <Card key={sp.filePath} variant="elevated" padding={12}>
                  <div style={{ fontWeight: 600 }}>{sp.fileName}</div>
                </Card>
              ))
            )}
          </div>
        )}

        {tab === "screenshots" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {screenshots.length === 0 ? (
              <EmptyState title={t("LuminaUI.instances.emptyScreenshots")} />
            ) : (
              screenshots.map((sc) => (
                <Card key={sc.filePath} variant="elevated" padding={12}>
                  <div style={{ fontWeight: 600 }}>{sc.fileName}</div>
                </Card>
              ))
            )}
          </div>
        )}

        {tab === "settings" && (
          <Card variant="elevated" padding={8}>
            <OptionRow
              title={t("LuminaUI.instances.useSpecConfig")}
              description={t("LuminaUI.instances.useSpecConfigDesc")}
              action={
                <Switch
                  checked={Boolean(summary?.useSpecGameConfig)}
                  onChange={(v) => instanceCtx?.handleUpdateInstanceConfig("use_spec_game_config", v)}
                />
              }
            />
            {gameConfig && (
              <>
                <OptionRow
                  title={t("LuminaUI.settings.game.autoMemory")}
                  action={
                    <Switch
                      checked={gameConfig.performance.autoMemAllocation}
                      onChange={(v) =>
                        instanceCtx?.handleUpdateInstanceConfig("spec_game_config.performance.auto_mem_allocation", v)
                      }
                    />
                  }
                />
                <OptionRow
                  title={t("LuminaUI.settings.game.maxMemory", { mb: gameConfig.performance.maxMemAllocation })}
                  action={
                    <div style={{ width: 180 }}>
                      <Slider
                        min={512}
                        max={16384}
                        step={256}
                        value={gameConfig.performance.maxMemAllocation}
                        onChange={(v) =>
                          instanceCtx?.handleUpdateInstanceConfig("spec_game_config.performance.max_mem_allocation", v)
                        }
                      />
                    </div>
                  }
                />
                {javaInfos.length > 0 && (
                  <OptionRow
                    title={t("LuminaUI.instances.javaRuntime")}
                    action={
                      <Select
                        value={gameConfig.gameJava.execPath}
                        onChange={(v) =>
                          instanceCtx?.handleUpdateInstanceConfig("spec_game_config.game_java.exec_path", v)
                        }
                        options={javaInfos.map((j) => ({
                          value: j.execPath,
                          label: `Java ${j.majorVersion}`,
                        }))}
                      />
                    }
                  />
                )}
                <OptionRow
                  title={t("LuminaUI.instances.resetToGlobal")}
                  action={
                    <Button size="sm" variant="outlined" onClick={() => instanceCtx?.handleResetInstanceGameConfig()}>
                      {t("LuminaUI.common.reset")}
                    </Button>
                  }
                />
              </>
            )}
          </Card>
        )}
      </Card>
    </div>
  );
};

export const InstancesRoutes: React.FC = () => (
  <Routes>
    <Route index element={<InstancesListPage />} />
    <Route path="list" element={<InstancesListPage />} />
    <Route path="add-import" element={<AddImportInstancePage />} />
    <Route
      path="details/:id/*"
      element={
        <InstanceContextProvider>
          <InstanceDetailsShell />
        </InstanceContextProvider>
      }
    />
  </Routes>
);
