import { appCacheDir, join } from "@tauri-apps/api/path";
import { openUrl } from "@tauri-apps/plugin-opener";
import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { LuDownload, LuExternalLink, LuNewspaper, LuSearch } from "react-icons/lu";
import { useLauncherConfig } from "@/contexts/config";
import { useGlobalData } from "@/contexts/global-data";
import { useTaskContext } from "@/contexts/task";
import { useToast } from "@/contexts/toast";
import { InstanceSubdirType, ModLoaderType } from "@/enums/instance";
import { OtherResourceSource, OtherResourceType } from "@/enums/resource";
import { NewsPostSummary } from "@/models/news-post";
import { OtherResourceFileInfo, OtherResourceInfo, OtherResourceVersionPack } from "@/models/resource";
import { DiscoverService } from "@/services/discover";
import { InstanceService } from "@/services/instance";
import { ResourceService } from "@/services/resource";
import {
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  EmptyState,
  Select,
  Tabs,
  Tag,
  TextField,
} from "@/ui";

export const DiscoverPage: React.FC = () => {
  const { t } = useTranslation();
  const toast = useToast();
  const { config } = useLauncherConfig();
  const { selectedInstance, getInstanceList } = useGlobalData();
  const { handleSubmitDownloadGroup } = useTaskContext();
  const instances = getInstanceList() || [];

  const [mainTab, setMainTab] = useState("resources");
  const [source, setSource] = useState<OtherResourceSource>(OtherResourceSource.Modrinth);
  const [resourceType, setResourceType] = useState<OtherResourceType>(OtherResourceType.Mod);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<OtherResourceInfo[]>([]);
  const [news, setNews] = useState<NewsPostSummary[]>([]);

  const [activeResource, setActiveResource] = useState<OtherResourceInfo | null>(null);
  const [versionPacks, setVersionPacks] = useState<OtherResourceVersionPack[]>([]);
  const [loadingVersions, setLoadingVersions] = useState(false);
  const [targetInstanceId, setTargetInstanceId] = useState(selectedInstance?.id || "");

  const handleSearch = useCallback(async () => {
    setLoading(true);
    try {
      const sortBy = source === OtherResourceSource.Modrinth ? "downloads" : "Total downloads";
      const res = await ResourceService.fetchResourceListByName(
        resourceType,
        query.trim(),
        selectedInstance?.version || "",
        "",
        sortBy,
        source,
        0,
        20
      );
      if (res.status === "success") {
        setResults(res.data.list || []);
      } else {
        toast({ title: res.message, description: res.details, status: "error" });
      }
    } finally {
      setLoading(false);
    }
  }, [query, resourceType, selectedInstance?.version, source, toast]);

  useEffect(() => {
    if (mainTab === "resources") {
      void handleSearch();
    } else if (mainTab === "news" && news.length === 0) {
      DiscoverService.fetchNewsSourcesInfo().then((srcRes) => {
        if (srcRes.status === "success" && srcRes.data.length > 0) {
          DiscoverService.fetchNewsPostSummaries(
            srcRes.data.slice(0, 3).map((s: any) => ({ url: s.url || s.rssUrl || "", cursor: 0 }))
          ).then((postRes) => {
            if (postRes.status === "success") {
              setNews(postRes.data.posts || []);
            }
          });
        }
      });
    }
  }, [mainTab, source, resourceType]);

  const openDownloadDialog = async (item: OtherResourceInfo) => {
    setActiveResource(item);
    setTargetInstanceId(selectedInstance?.id || instances[0]?.id || "");
    if (!item.id) return;
    setLoadingVersions(true);
    try {
      const isModpack = item.type === OtherResourceType.ModPack;
      const inst = instances.find((i) => i.id === (selectedInstance?.id || instances[0]?.id));
      const res = await ResourceService.fetchResourceVersionPacks(
        item.id,
        isModpack ? "All" : inst?.modLoader?.loaderType || ("All" as ModLoaderType | "All"),
        isModpack ? [] : inst?.version ? [inst.version] : [],
        item.source || source,
        item.type
      );
      if (res.status === "success") {
        setVersionPacks(res.data || []);
      } else {
        toast({ title: res.message, description: res.details, status: "error" });
      }
    } finally {
      setLoadingVersions(false);
    }
  };

  const handleInstallFile = async (file: OtherResourceFileInfo) => {
    const displayName = activeResource?.translatedName || activeResource?.name || file.name;
    if (activeResource?.type === OtherResourceType.ModPack) {
      const baseDir = config.download.cache.directory || (await appCacheDir());
      const dest = await join(baseDir, file.fileName);
      handleSubmitDownloadGroup(`modpack?${displayName}`, [
        {
          name: file.fileName,
          executor: "download",
          spec: { url: file.downloadUrl },
          dest,
          sha1: file.sha1 || undefined,
        },
      ]);
      toast({ title: t("LuminaUI.downloads.added"), status: "success" });
      setActiveResource(null);
      return;
    }

    const instId = targetInstanceId || selectedInstance?.id;
    if (!instId) {
      toast({ title: t("LaunchPage.Text.noSelectedGame"), status: "warning" });
      return;
    }
    const isResPack = activeResource?.type === OtherResourceType.ResourcePack;
    const isShader = activeResource?.type === OtherResourceType.ShaderPack;
    const subdir = isResPack
      ? InstanceSubdirType.ResourcePacks
      : isShader
        ? InstanceSubdirType.ShaderPacks
        : InstanceSubdirType.Mods;
    const prefix = isResPack ? "resourcepack" : isShader ? "shader" : "mod";

    const dirRes = await InstanceService.retrieveInstanceSubdirPath(instId, subdir);
    if (dirRes.status !== "success") {
      toast({ title: dirRes.message, description: dirRes.details, status: "error" });
      return;
    }
    const dest = await join(dirRes.data, file.fileName);
    handleSubmitDownloadGroup(`${prefix}?${displayName}`, [
      {
        name: file.fileName,
        executor: "download",
        spec: { url: file.downloadUrl },
        dest,
        sha1: file.sha1 || undefined,
      },
    ]);
    toast({ title: t("LuminaUI.downloads.added"), status: "success" });
    setActiveResource(null);
  };

  return (
    <div className="content-full-y" style={{ maxWidth: 1080, margin: "0 auto" }}>
      <Card variant="glass" padding={18} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <Tabs
            activeKey={mainTab}
            onChange={setMainTab}
            tabs={[
              { key: "resources", label: t("HeadNavBar.navList.discover"), icon: <LuSearch size={14} /> },
              { key: "news", label: t("LuminaUI.discover.newsTab"), icon: <LuNewspaper size={14} /> },
            ]}
          />
          {mainTab === "resources" && (
            <div style={{ display: "flex", gap: 6 }}>
              <Chip
                selected={source === OtherResourceSource.Modrinth}
                onClick={() => setSource(OtherResourceSource.Modrinth)}
              >
                Modrinth
              </Chip>
              <Chip
                selected={source === OtherResourceSource.CurseForge}
                onClick={() => setSource(OtherResourceSource.CurseForge)}
              >
                CurseForge
              </Chip>
            </div>
          )}
        </div>

        {mainTab === "resources" ? (
          <>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <div style={{ flex: 1, minWidth: 220 }}>
                <TextField
                  leadingIcon={<LuSearch size={15} />}
                  placeholder={t("LuminaUI.discover.searchPlaceholder")}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                />
              </div>
              <Button onClick={handleSearch}>{t("HeadNavBar.navList.search")}</Button>
            </div>

            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {[
                { type: OtherResourceType.Mod, label: t("LuminaUI.discover.typeMod") },
                { type: OtherResourceType.ModPack, label: t("LuminaUI.discover.typeModpack") },
                { type: OtherResourceType.ResourcePack, label: t("LuminaUI.discover.typeResourcePack") },
                { type: OtherResourceType.ShaderPack, label: t("LuminaUI.discover.typeShader") },
              ].map((item) => (
                <Chip
                  key={item.type}
                  selected={resourceType === item.type}
                  onClick={() => setResourceType(item.type)}
                >
                  {item.label}
                </Chip>
              ))}
            </div>

            {loading ? (
              <div style={{ display: "flex", justifyContent: "center", padding: 36 }}>
                <CircularProgress size={28} />
              </div>
            ) : results.length === 0 ? (
              <EmptyState title={t("LuminaUI.discover.empty")} />
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 12 }}>
                {results.map((item, idx) => (
                  <Card
                    key={item.id || idx}
                    variant="elevated"
                    interactive
                    padding={12}
                    onClick={() => openDownloadDialog(item)}
                    style={{ display: "flex", gap: 12, alignItems: "flex-start" }}
                  >
                    {item.iconSrc && (
                      <img
                        src={item.iconSrc}
                        alt={item.name}
                        style={{ width: 44, height: 44, borderRadius: 10, objectFit: "cover", flexShrink: 0 }}
                      />
                    )}
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="ellipsis-text" style={{ fontWeight: 600, fontSize: 14 }}>
                        {item.translatedName || item.name}
                      </div>
                      <div
                        className="secondary-text"
                        style={{
                          fontSize: 12,
                          marginTop: 3,
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {item.translatedDescription || item.description}
                      </div>
                      <div style={{ display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
                        <Tag tone="primary">
                          {t("LuminaUI.discover.downloadsCount", {
                            count: item.downloads.toLocaleString(),
                          })}
                        </Tag>
                        {item.author && <Tag tone="neutral">{item.author}</Tag>}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </>
        ) : news.length === 0 ? (
          <EmptyState title={t("LuminaUI.discover.noNews")} />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {news.map((post, i) => (
              <Card
                key={post.link || i}
                variant="elevated"
                interactive
                padding={14}
                onClick={() => post.link && openUrl(post.link)}
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{post.title}</div>
                </div>
                <LuExternalLink size={16} />
              </Card>
            ))}
          </div>
        )}
      </Card>

      <Dialog
        open={Boolean(activeResource)}
        onClose={() => setActiveResource(null)}
        title={activeResource?.translatedName || activeResource?.name}
        maxWidth={560}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {activeResource?.type !== OtherResourceType.ModPack && instances.length > 0 && (
            <Select
              label={t("HeadNavBar.navList.instances")}
              value={targetInstanceId}
              onChange={setTargetInstanceId}
              options={instances.map((i) => ({ value: i.id, label: `${i.name} (${i.version})` }))}
            />
          )}
          {loadingVersions ? (
            <div style={{ display: "flex", justifyContent: "center", padding: 24 }}>
              <CircularProgress size={24} />
            </div>
          ) : versionPacks.length === 0 ? (
            <EmptyState title={t("LuminaUI.discover.noCompatibleFiles")} />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 300, overflowY: "auto" }}>
              {versionPacks.flatMap((p) => p.items).slice(0, 20).map((file, idx) => (
                <Card key={file.resourceId + idx} variant="outlined" padding={10}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                    <div style={{ minWidth: 0 }}>
                      <div className="ellipsis-text" style={{ fontWeight: 600, fontSize: 13 }}>{file.name}</div>
                      <div className="secondary-text ellipsis-text" style={{ fontSize: 11.5 }}>{file.fileName}</div>
                    </div>
                    <Button
                      size="sm"
                      variant="tonal"
                      leftIcon={<LuDownload size={13} />}
                      onClick={() => handleInstallFile(file)}
                    >
                      {t("LuminaUI.common.install")}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </Dialog>
    </div>
  );
};
