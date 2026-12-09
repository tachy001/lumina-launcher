import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { LuPlus, LuRefreshCw, LuTrash2, LuUserCheck } from "react-icons/lu";
import * as skinview3d from "skinview3d";
import { useLauncherConfig } from "@/contexts/config";
import { useGlobalData, useGlobalDataDispatch } from "@/contexts/global-data";
import { useToast } from "@/contexts/toast";
import { PlayerType } from "@/enums/account";
import { AccountService } from "@/services/account";
import { Button, Card, Dialog, EmptyState, IconButton, PlayerAvatar, Tabs, Tag, TextField } from "@/ui";

export const AccountsPage: React.FC = () => {
  const { t } = useTranslation();
  const toast = useToast();
  const { update } = useLauncherConfig();
  const { selectedPlayer, getPlayerList } = useGlobalData();
  const { setPlayerList } = useGlobalDataDispatch();
  const playerList = getPlayerList() || [];

  const [addOpen, setAddOpen] = useState(false);
  const [addTab, setAddTab] = useState("offline");
  const [offlineName, setOfflineName] = useState("");
  const [oauthCode, setOauthCode] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !selectedPlayer) return;
    const viewer = new skinview3d.SkinViewer({
      canvas,
      width: 240,
      height: 300,
      skin: "/images/skins/steve.png",
    });
    viewer.animation = new skinview3d.WalkingAnimation();
    return () => {
      viewer.dispose();
    };
  }, [selectedPlayer]);

  const refreshPlayers = () => {
    AccountService.retrievePlayerList().then((res) => {
      if (res.status === "success") setPlayerList(res.data);
    });
  };

  const handleAddOffline = async () => {
    if (!offlineName.trim()) return;
    const res = await AccountService.addPlayerOffline(offlineName.trim());
    if (res.status === "success") {
      toast({ title: res.message, status: "success" });
      setOfflineName("");
      setAddOpen(false);
      refreshPlayers();
    } else {
      toast({ title: res.message, description: res.details, status: "error" });
    }
  };

  const handleStartOauth = async () => {
    const res = await AccountService.fetchOAuthCode("microsoft");
    if (res.status === "success") {
      setOauthCode(res.data.userCode);
      const loginRes = await AccountService.addPlayerOAuth("microsoft", res.data);
      if (loginRes.status === "success") {
        toast({ title: loginRes.message, status: "success" });
        setOauthCode(null);
        setAddOpen(false);
        refreshPlayers();
      } else {
        toast({ title: loginRes.message, description: loginRes.details, status: "error" });
      }
    } else {
      toast({ title: res.message, description: res.details, status: "error" });
    }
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
            {t("AccountsPage.add", { defaultValue: "Add Account" })}
          </Button>
        </div>

        {playerList.length === 0 ? (
          <EmptyState
            title={t("LaunchPage.Text.noSelectedPlayer")}
            action={
              <Button size="sm" onClick={() => setAddOpen(true)}>
                {t("AccountsPage.add", { defaultValue: "Add Account" })}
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
                      label="Refresh"
                      onClick={(e) => {
                        e.stopPropagation();
                        AccountService.refreshPlayer(player.id).then(refreshPlayers);
                      }}
                    />
                    <IconButton
                      size="sm"
                      icon={<LuTrash2 size={14} />}
                      label="Delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        AccountService.deletePlayer(player.id).then(refreshPlayers);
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
          justifyContent: "center",
          backgroundImage: 'url("/images/skins/panorama.jpg")',
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {selectedPlayer ? (
          <canvas ref={canvasRef} />
        ) : (
          <EmptyState title={t("LaunchPage.Text.noSelectedPlayer")} />
        )}
      </Card>

      <Dialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={t("AccountsPage.add", { defaultValue: "Add Account" })}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Tabs
            activeKey={addTab}
            onChange={setAddTab}
            tabs={[
              { key: "offline", label: t("Enums.playerTypes.offline", { defaultValue: "Offline" }) },
              { key: "microsoft", label: "Microsoft" },
            ]}
          />
          {addTab === "offline" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <TextField
                label={t("AccountsPage.username", { defaultValue: "Player Name" })}
                value={offlineName}
                onChange={(e) => setOfflineName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddOffline()}
              />
              <Button onClick={handleAddOffline}>{t("General.confirm", { defaultValue: "Confirm" })}</Button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {oauthCode ? (
                <Card variant="filled" padding={12}>
                  <div style={{ fontSize: 12.5 }} className="secondary-text">Device Code</div>
                  <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: 2 }}>{oauthCode}</div>
                </Card>
              ) : (
                <Button onClick={handleStartOauth}>
                  {t("AccountsPage.microsoftLogin", { defaultValue: "Sign in with Microsoft" })}
                </Button>
              )}
            </div>
          )}
        </div>
      </Dialog>
    </div>
  );
};
