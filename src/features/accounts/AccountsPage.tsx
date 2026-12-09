import { open } from "@tauri-apps/plugin-dialog";
import { openUrl } from "@tauri-apps/plugin-opener";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { LuExternalLink, LuPlus, LuRefreshCw, LuTrash2, LuUpload, LuUserCheck } from "react-icons/lu";
import { useSearchParams } from "react-router-dom";
import * as skinview3d from "skinview3d";
import { useLauncherConfig } from "@/contexts/config";
import { useGlobalData, useGlobalDataDispatch } from "@/contexts/global-data";
import { useToast } from "@/contexts/toast";
import { PlayerType, PresetRole, SkinModel, TextureType } from "@/enums/account";
import { DeviceAuthResponseInfo, Player } from "@/models/account";
import { AccountService } from "@/services/account";
import { Button, Card, Dialog, EmptyState, IconButton, PlayerAvatar, Select, Tabs, Tag, TextField } from "@/ui";

const formatTextureSrc = (raw?: string): string | undefined => {
  if (!raw) return undefined;
  if (raw.startsWith("data:") || raw.startsWith("http") || raw.startsWith("/")) return raw;
  return `data:image/png;base64,${raw}`;
};

export const AccountsPage: React.FC = () => {
  const { t } = useTranslation();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const { update } = useLauncherConfig();
  const { selectedPlayer, getPlayerList, getAuthServerList } = useGlobalData();
  const { setPlayerList } = useGlobalDataDispatch();
  const playerList = getPlayerList() || [];
  const authServers = getAuthServerList() || [];

  const [addOpen, setAddOpen] = useState(false);
  const [addTab, setAddTab] = useState("offline");
  const [offlineName, setOfflineName] = useState("");
  const [oauthInfo, setOauthInfo] = useState<DeviceAuthResponseInfo | null>(null);

  // 3rd-party Authlib-Injector state
  const [selectedServerUrl, setSelectedServerUrl] = useState("");
  const [newServerUrl, setNewServerUrl] = useState("");
  const [showAddServer, setShowAddServer] = useState(false);
  const [thirdPartyUser, setThirdPartyUser] = useState("");
  const [thirdPartyPass, setThirdPartyPass] = useState("");
  const [profileChoices, setProfileChoices] = useState<Player[]>([]);

  // Offline skin model state
  const [skinModel, setSkinModel] = useState<SkinModel>(SkinModel.Default);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (searchParams.get("add") === "true") {
      setAddOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    if (!selectedServerUrl && authServers.length > 0) {
      setSelectedServerUrl(authServers[0].authUrl);
    }
  }, [authServers, selectedServerUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !selectedPlayer) return;

    const skinTex = selectedPlayer.textures?.find(
      (tex) => tex.textureType.toUpperCase() === "SKIN"
    );
    const capeTex = selectedPlayer.textures?.find(
      (tex) => tex.textureType.toUpperCase() === "CAPE"
    );
    const skinSrc = formatTextureSrc(skinTex?.image) || "/images/skins/steve.png";
    const capeSrc = formatTextureSrc(capeTex?.image);

    const viewer = new skinview3d.SkinViewer({
      canvas,
      width: 240,
      height: 300,
      skin: skinSrc,
      model: skinTex?.model === SkinModel.Slim ? "slim" : "default",
    });
    if (capeSrc) {
      void viewer.loadCape(capeSrc);
    }
    viewer.animation = new skinview3d.WalkingAnimation();
    return () => {
      viewer.dispose();
    };
  }, [selectedPlayer]);

  const refreshPlayers = async (autoSelectNewest = false) => {
    const res = await AccountService.retrievePlayerList();
    if (res.status === "success") {
      const list = res.data || [];
      setPlayerList(list);
      if (autoSelectNewest && list.length > 0) {
        update("states.shared.selectedPlayerId", list[list.length - 1].id);
      } else if (
        selectedPlayer &&
        !list.some((p) => p.id === selectedPlayer.id)
      ) {
        update("states.shared.selectedPlayerId", list[0]?.id || "");
      }
    }
  };

  const closeAddDialog = () => {
    if (oauthInfo) {
      void AccountService.cancelOAuth();
      setOauthInfo(null);
    }
    setProfileChoices([]);
    setAddOpen(false);
  };

  const handleAddOffline = async () => {
    if (!offlineName.trim()) return;
    const res = await AccountService.addPlayerOffline(offlineName.trim());
    if (res.status === "success") {
      toast({ title: res.message, status: "success" });
      setOfflineName("");
      setAddOpen(false);
      await refreshPlayers(!selectedPlayer);
    } else {
      toast({ title: res.message, description: res.details, status: "error" });
    }
  };

  const handleStartOauth = async () => {
    const res = await AccountService.fetchOAuthCode("microsoft");
    if (res.status === "success") {
      setOauthInfo(res.data);
      const loginRes = await AccountService.addPlayerOAuth("microsoft", res.data);
      if (loginRes.status === "success") {
        toast({ title: loginRes.message, status: "success" });
        setOauthInfo(null);
        setAddOpen(false);
        await refreshPlayers(!selectedPlayer);
      } else {
        setOauthInfo(null);
        toast({ title: loginRes.message, description: loginRes.details, status: "error" });
      }
    } else {
      toast({ title: res.message, description: res.details, status: "error" });
    }
  };

  const handleAddAuthServer = async () => {
    if (!newServerUrl.trim()) return;
    const fetchRes = await AccountService.fetchAuthServer(newServerUrl.trim());
    if (fetchRes.status !== "success") {
      toast({ title: fetchRes.message, description: fetchRes.details, status: "error" });
      return;
    }
    const addRes = await AccountService.addAuthServer(fetchRes.data.authUrl);
    if (addRes.status === "success") {
      toast({ title: addRes.message, status: "success" });
      setSelectedServerUrl(fetchRes.data.authUrl);
      setNewServerUrl("");
      setShowAddServer(false);
      getAuthServerList(true);
    } else {
      toast({ title: addRes.message, description: addRes.details, status: "error" });
    }
  };

  const handleThirdPartyLogin = async () => {
    if (!selectedServerUrl || !thirdPartyUser.trim() || !thirdPartyPass) return;
    const res = await AccountService.addPlayer3rdPartyPassword(
      selectedServerUrl,
      thirdPartyUser.trim(),
      thirdPartyPass
    );
    if (res.status !== "success") {
      toast({ title: res.message, description: res.details, status: "error" });
      return;
    }
    if (res.data && res.data.length > 0) {
      setProfileChoices(res.data);
      return;
    }
    toast({ title: res.message, status: "success" });
    setThirdPartyUser("");
    setThirdPartyPass("");
    setAddOpen(false);
    await refreshPlayers(!selectedPlayer);
  };

  return (
    <div
      className="content-full-y"
      style={{
        maxWidth: 1040,
        margin: "0 auto",
        display: "grid",
        gridTemplateColumns: "minmax(280px, 1.2fr) minmax(260px, 1fr)",
        gap: 16,
        height: "100%",
      }}
    >
      <Card variant="glass" padding={18} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: 17, fontWeight: 600 }}>
            {t("HeadNavBar.navList.accounts")}
          </div>
          <Button size="sm" leftIcon={<LuPlus size={14} />} onClick={() => setAddOpen(true)}>
            {t("LuminaUI.accounts.addAccount")}
          </Button>
        </div>

        {playerList.length === 0 ? (
          <EmptyState
            title={t("LaunchPage.Text.noSelectedPlayer")}
            action={
              <Button size="sm" onClick={() => setAddOpen(true)}>
                {t("LuminaUI.accounts.addAccount")}
              </Button>
            }
          />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8, overflowY: "auto" }}>
            {playerList.map((player) => {
              const isSelected = player.id === selectedPlayer?.id;
              return (
                <Card
                  key={player.id}
                  variant={isSelected ? "filled" : "elevated"}
                  interactive
                  padding={12}
                  onClick={() => update("states.shared.selectedPlayerId", player.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderColor: isSelected ? "var(--md-sys-color-primary)" : undefined,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                    <PlayerAvatar player={player} size={38} />
                    <div style={{ minWidth: 0 }}>
                      <div className="ellipsis-text" style={{ fontWeight: 600, fontSize: 14 }}>{player.name}</div>
                      <Tag tone={isSelected ? "primary" : "neutral"} style={{ marginTop: 4 }}>
                        {t(
                          `Enums.playerTypes.${
                            player.playerType === PlayerType.ThirdParty
                              ? "3rdpartyShort"
                              : player.playerType
                          }`
                        )}
                      </Tag>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    {isSelected && <LuUserCheck size={16} color="var(--md-sys-color-primary)" />}
                    <IconButton
                      size="sm"
                      icon={<LuRefreshCw size={14} />}
                      label={t("LuminaUI.common.refresh")}
                      onClick={(e) => {
                        e.stopPropagation();
                        AccountService.refreshPlayer(player.id).then((res) => {
                          if (res.status === "success") {
                            toast({ title: res.message, status: "success" });
                            void refreshPlayers();
                          } else {
                            toast({ title: res.message, description: res.details, status: "error" });
                          }
                        });
                      }}
                    />
                    <IconButton
                      size="sm"
                      icon={<LuTrash2 size={14} />}
                      label={t("LuminaUI.common.delete")}
                      onClick={(e) => {
                        e.stopPropagation();
                        AccountService.deletePlayer(player.id).then(() => void refreshPlayers());
                      }}
                    />
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </Card>

      <Card
        variant="glass"
        padding={18}
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundImage: 'url("/images/skins/panorama.jpg")',
          backgroundSize: "cover",
          backgroundPosition: "center",
          gap: 12,
        }}
      >
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {selectedPlayer ? (
            <canvas ref={canvasRef} />
          ) : (
            <EmptyState title={t("LaunchPage.Text.noSelectedPlayer")} />
          )}
        </div>

        {selectedPlayer?.playerType === PlayerType.Offline && (
          <Card variant="glass" padding={10} style={{ width: "100%", display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
              <div style={{ display: "flex", gap: 6 }}>
                <Button
                  size="sm"
                  variant="tonal"
                  onClick={async () => {
                    const res = await AccountService.updatePlayerSkinOfflinePreset(
                      selectedPlayer.id,
                      PresetRole.Steve
                    );
                    if (res.status === "success") await refreshPlayers();
                    else toast({ title: res.message, description: res.details, status: "error" });
                  }}
                >
                  {t("LuminaUI.accounts.skinSteve")}
                </Button>
                <Button
                  size="sm"
                  variant="tonal"
                  onClick={async () => {
                    const res = await AccountService.updatePlayerSkinOfflinePreset(
                      selectedPlayer.id,
                      PresetRole.Alex
                    );
                    if (res.status === "success") await refreshPlayers();
                    else toast({ title: res.message, description: res.details, status: "error" });
                  }}
                >
                  {t("LuminaUI.accounts.skinAlex")}
                </Button>
              </div>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <Select
                  value={skinModel}
                  onChange={(v) => setSkinModel(v as SkinModel)}
                  options={[
                    { value: SkinModel.Default, label: t("LuminaUI.accounts.skinModelDefault") },
                    { value: SkinModel.Slim, label: t("LuminaUI.accounts.skinModelSlim") },
                  ]}
                />
                <Button
                  size="sm"
                  variant="filled"
                  leftIcon={<LuUpload size={13} />}
                  onClick={async () => {
                    const picked = await open({
                      multiple: false,
                      filters: [{ name: t("LuminaUI.accounts.skinFilter"), extensions: ["png"] }],
                    });
                    if (typeof picked !== "string") return;
                    const res = await AccountService.updatePlayerSkinOfflineLocal(
                      selectedPlayer.id,
                      picked,
                      TextureType.Skin,
                      skinModel
                    );
                    if (res.status === "success") {
                      toast({ title: res.message, status: "success" });
                      await refreshPlayers();
                    } else {
                      toast({ title: res.message, description: res.details, status: "error" });
                    }
                  }}
                >
                  {t("LuminaUI.accounts.uploadLocalSkin")}
                </Button>
              </div>
            </div>
          </Card>
        )}
      </Card>

      <Dialog
        open={addOpen}
        onClose={closeAddDialog}
        title={t("LuminaUI.accounts.addAccount")}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Tabs
            activeKey={addTab}
            onChange={(k) => {
              if (oauthInfo) {
                void AccountService.cancelOAuth();
                setOauthInfo(null);
              }
              setProfileChoices([]);
              setAddTab(k);
            }}
            tabs={[
              { key: "offline", label: t("LuminaUI.accounts.offlineTab") },
              { key: "microsoft", label: t("LuminaUI.accounts.microsoftTab") },
              { key: "3rdparty", label: t("LuminaUI.accounts.thirdPartyTab") },
            ]}
          />

          {addTab === "offline" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <TextField
                label={t("LuminaUI.accounts.playerName")}
                value={offlineName}
                onChange={(e) => setOfflineName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddOffline()}
              />
              <Button onClick={handleAddOffline}>{t("LuminaUI.common.confirm")}</Button>
            </div>
          )}

          {addTab === "microsoft" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {oauthInfo ? (
                <Card variant="filled" padding={12} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div style={{ fontSize: 12.5 }} className="secondary-text">
                    {t("LuminaUI.accounts.deviceCode")}
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: 2 }}>
                    {oauthInfo.userCode}
                  </div>
                  <Button
                    size="sm"
                    variant="tonal"
                    leftIcon={<LuExternalLink size={14} />}
                    onClick={() => openUrl(oauthInfo.verificationUri)}
                  >
                    {t("LuminaUI.accounts.openVerifyPage")}
                  </Button>
                </Card>
              ) : (
                <Button onClick={handleStartOauth}>
                  {t("LuminaUI.accounts.microsoftSignIn")}
                </Button>
              )}
            </div>
          )}

          {addTab === "3rdparty" && (
            profileChoices.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                  {t("LuminaUI.accounts.selectProfileTitle")}
                </div>
                {profileChoices.map((profile) => (
                  <Card
                    key={profile.id}
                    variant="elevated"
                    interactive
                    padding={10}
                    onClick={async () => {
                      const res = await AccountService.addPlayerFromSelection(profile);
                      if (res.status === "success") {
                        toast({ title: res.message, status: "success" });
                        setProfileChoices([]);
                        setAddOpen(false);
                        await refreshPlayers(!selectedPlayer);
                      } else {
                        toast({ title: res.message, description: res.details, status: "error" });
                      }
                    }}
                  >
                    <div style={{ fontWeight: 600 }}>{profile.name}</div>
                  </Card>
                ))}
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
                  <div style={{ flex: 1 }}>
                    <Select
                      label={t("LuminaUI.accounts.authServer")}
                      value={selectedServerUrl}
                      onChange={setSelectedServerUrl}
                      options={authServers.map((s) => ({ value: s.authUrl, label: s.name }))}
                    />
                  </div>
                  <Button size="sm" variant="outlined" onClick={() => setShowAddServer((v) => !v)}>
                    {t("LuminaUI.accounts.addAuthServer")}
                  </Button>
                </div>

                {showAddServer && (
                  <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
                    <div style={{ flex: 1 }}>
                      <TextField
                        placeholder={t("LuminaUI.accounts.authServerUrlPlaceholder")}
                        value={newServerUrl}
                        onChange={(e) => setNewServerUrl(e.target.value)}
                      />
                    </div>
                    <Button size="sm" variant="tonal" onClick={handleAddAuthServer}>
                      {t("LuminaUI.common.confirm")}
                    </Button>
                  </div>
                )}

                <TextField
                  label={t("LuminaUI.accounts.emailOrUser")}
                  value={thirdPartyUser}
                  onChange={(e) => setThirdPartyUser(e.target.value)}
                />
                <TextField
                  label={t("LuminaUI.accounts.password")}
                  type="password"
                  value={thirdPartyPass}
                  onChange={(e) => setThirdPartyPass(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleThirdPartyLogin()}
                />
                <Button onClick={handleThirdPartyLogin} disabled={!selectedServerUrl}>
                  {t("LuminaUI.common.confirm")}
                </Button>
              </div>
            )
          )}
        </div>
      </Dialog>
    </div>
  );
};
