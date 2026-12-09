import React from "react";
import { useTranslation } from "react-i18next";
import {
  LuArrowLeftRight,
  LuCompass,
  LuFolderPlus,
  LuPlay,
  LuPlus,
  LuSearch,
  LuSettings,
} from "react-icons/lu";
import { useNavigate } from "react-router-dom";
import { useLauncherConfig } from "@/contexts/config";
import { useGlobalData } from "@/contexts/global-data";
import { useSharedModals } from "@/contexts/shared-modal";
import { PlayerType } from "@/enums/account";
import {
  Button,
  Card,
  ExtendedFab,
  IconButton,
  LoaderIcon,
  LuminaBrandIcon,
  PlayerAvatar,
  Popover,
  Tag,
} from "@/ui";

export const LaunchPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { update } = useLauncherConfig();
  const { openSharedModal } = useSharedModals();
  const { selectedPlayer, selectedInstance, getPlayerList, getInstanceList } =
    useGlobalData();

  const playerList = getPlayerList() || [];
  const instanceList = getInstanceList() || [];

  return (
    <div
      style={{
        height: "100%",
        padding: "16px 24px 24px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 20,
      }}
    >
      {/* Top-left Brand & Active Instance Status Pill */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Card
          variant="glass"
          style={{
            padding: "8px 14px",
            borderRadius: "var(--md-sys-shape-corner-full)",
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <LuminaBrandIcon size={22} />
          <span style={{ fontWeight: 600, fontSize: 13.5 }}>晴屿启动器 · Lumina</span>
          {selectedInstance && (
            <>
              <span style={{ opacity: 0.35 }}>|</span>
              <LoaderIcon
                loaderType={selectedInstance.modLoader.loaderType}
                optifine={Boolean(selectedInstance.optifine)}
                size={20}
              />
              <span style={{ fontSize: 12.5, fontWeight: 500 }}>{selectedInstance.name}</span>
              <Tag tone="primary">{selectedInstance.version}</Tag>
            </>
          )}
        </Card>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 24,
        }}
      >
        {/* Bottom-left M3 Assist Chips */}
      <Card
        variant="glass"
        style={{
          padding: "6px 10px",
          borderRadius: "var(--md-sys-shape-corner-full)",
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <Button
          size="sm"
          variant="tonal"
          leftIcon={<LuFolderPlus size={14} />}
          onClick={() => navigate("/instances/add-import")}
        >
          {t("InstancesLayout.top.add")}
        </Button>
        <Button
          size="sm"
          variant="tonal"
          leftIcon={<LuCompass size={14} />}
          onClick={() => navigate("/discover")}
        >
          {t("HeadNavBar.navList.discover")}
        </Button>
        <Button
          size="sm"
          variant="tonal"
          leftIcon={<LuSearch size={14} />}
          onClick={() => openSharedModal("spotlight-search")}
        >
          {t("HeadNavBar.navList.search")}
        </Button>
      </Card>

      {/* Bottom-right Account Card + Extended FAB Launch */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: 14,
          flexWrap: "wrap",
          justifyContent: "flex-end",
        }}
      >
        <Card
          variant="glass"
          style={{
            width: 224,
            height: 68,
            padding: "10px 14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          {selectedPlayer ? (
            <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, flex: 1 }}>
              <PlayerAvatar player={selectedPlayer} size={38} />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="ellipsis-text" style={{ fontWeight: 600, fontSize: 13.5 }}>
                  {selectedPlayer.name}
                </div>
                <Tag tone="secondary" style={{ marginTop: 4 }}>
                  {t(
                    `Enums.playerTypes.${
                      selectedPlayer.playerType === PlayerType.ThirdParty
                        ? "3rdpartyShort"
                        : selectedPlayer.playerType
                    }`
                  )}
                </Tag>
              </div>
            </div>
          ) : (
            <span className="secondary-text" style={{ fontSize: 13 }}>
              {t("LaunchPage.Text.noSelectedPlayer")}
            </span>
          )}

          {playerList.length === 0 ? (
            <IconButton
              size="sm"
              variant="tonal"
              icon={<LuPlus size={15} />}
              label={t("LaunchPage.SwitchButton.tooltip.addPlayer")}
              onClick={() => navigate("/accounts?add=true")}
            />
          ) : (
            <Popover
              align="right"
              direction="top"
              trigger={({ onClick }) => (
                <IconButton
                  size="sm"
                  variant="tonal"
                  icon={<LuArrowLeftRight size={14} />}
                  label={t("LaunchPage.SwitchButton.tooltip.switchPlayer")}
                  onClick={onClick}
                />
              )}
            >
              {(close) => (
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  {playerList.map((player) => (
                    <button
                      key={player.id}
                      type="button"
                      onClick={() => {
                        update("states.shared.selectedPlayerId", player.id);
                        close();
                      }}
                      style={{
                        textAlign: "left",
                        padding: "8px 10px",
                        borderRadius: "var(--md-sys-shape-corner-small)",
                        border: "none",
                        backgroundColor:
                          player.id === selectedPlayer?.id
                            ? "var(--md-sys-color-secondary-container)"
                            : "transparent",
                        color: "var(--md-sys-color-on-surface)",
                        cursor: "pointer",
                        fontSize: 13,
                      }}
                    >
                      {player.name}
                    </button>
                  ))}
                  <div style={{ borderTop: "1px solid var(--md-sys-color-outline-variant)", marginTop: 4, paddingTop: 4 }}>
                    <Button
                      size="sm"
                      variant="text"
                      fullWidth
                      onClick={() => {
                        close();
                        navigate("/accounts");
                      }}
                    >
                      {t("HeadNavBar.navList.accounts")}
                    </Button>
                  </div>
                </div>
              )}
            </Popover>
          )}
        </Card>

        <div style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 8 }}>
          <ExtendedFab
            id="main-launch-button"
            icon={<LuPlay size={20} />}
            label={t("LaunchPage.button.launch")}
            sublabel={
              selectedInstance
                ? selectedInstance.name
                : t("LaunchPage.Text.noSelectedGame")
            }
            onClick={() => {
              if (selectedInstance) {
                openSharedModal("launch", { instanceId: selectedInstance.id });
              } else {
                navigate("/instances/add-import");
              }
            }}
          />

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {selectedInstance && (
              <IconButton
                size="sm"
                variant="tonal"
                icon={<LuSettings size={14} />}
                label={t("LaunchPage.button.instanceSettings")}
                onClick={() =>
                  navigate(`/instances/details/${selectedInstance.id}/settings`)
                }
              />
            )}
            {instanceList.length === 0 ? (
              <IconButton
                size="sm"
                variant="tonal"
                icon={<LuPlus size={14} />}
                label={t("LaunchPage.SwitchButton.tooltip.addInstance")}
                onClick={() => navigate("/instances/add-import")}
              />
            ) : (
              <Popover
                align="right"
                direction="top"
                trigger={({ onClick }) => (
                  <IconButton
                    size="sm"
                    variant="tonal"
                    icon={<LuArrowLeftRight size={14} />}
                    label={t("LaunchPage.SwitchButton.tooltip.switchInstance")}
                    onClick={onClick}
                  />
                )}
              >
                {(close) => (
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    {instanceList.map((inst) => (
                      <button
                        key={inst.id}
                        type="button"
                        onClick={() => {
                          update("states.shared.selectedInstanceId", inst.id);
                          close();
                        }}
                        style={{
                          textAlign: "left",
                          padding: "8px 10px",
                          borderRadius: "var(--md-sys-shape-corner-small)",
                          border: "none",
                          backgroundColor:
                            inst.id === selectedInstance?.id
                              ? "var(--md-sys-color-secondary-container)"
                              : "transparent",
                          color: "var(--md-sys-color-on-surface)",
                          cursor: "pointer",
                          fontSize: 13,
                        }}
                      >
                        <div className="ellipsis-text" style={{ fontWeight: 500 }}>
                          {inst.name}
                        </div>
                        <div className="secondary-text" style={{ fontSize: 11 }}>
                          {inst.version}
                        </div>
                      </button>
                    ))}
                    <div style={{ borderTop: "1px solid var(--md-sys-color-outline-variant)", marginTop: 4, paddingTop: 4, display: "flex", gap: 4 }}>
                      <Button
                        size="sm"
                        variant="text"
                        fullWidth
                        onClick={() => {
                          close();
                          navigate("/instances/list");
                        }}
                      >
                        {t("HeadNavBar.navList.instances")}
                      </Button>
                      <Button
                        size="sm"
                        variant="tonal"
                        onClick={() => {
                          close();
                          navigate("/instances/add-import");
                        }}
                      >
                        +
                      </Button>
                    </div>
                  </div>
                )}
              </Popover>
            )}
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};
