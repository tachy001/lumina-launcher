import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { LuSearch } from "react-icons/lu";
import { useNavigate } from "react-router-dom";
import { useLauncherConfig } from "@/contexts/config";
import { useGlobalData } from "@/contexts/global-data";
import { useSharedModals } from "@/contexts/shared-modal";
import { useToast } from "@/contexts/toast";
import { LaunchService } from "@/services/launch";
import { Button, Checkbox, CircularProgress, Dialog, TextField } from "@/ui";

const LaunchModal: React.FC<{
  instanceId: string;
  onClose: () => void;
}> = ({ instanceId, onClose }) => {
  const { t } = useTranslation();
  const toast = useToast();
  const { selectedPlayer } = useGlobalData();
  const [statusText, setStatusText] = useState(
    t("LaunchModal.preparing", { defaultValue: "Preparing launch..." })
  );
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!selectedPlayer) {
      setErrorText(t("LaunchPage.Text.noSelectedPlayer"));
      return;
    }

    (async () => {
      try {
        setStatusText(t("LaunchModal.step1", { defaultValue: "Selecting Java runtime..." }));
        const s1 = await LaunchService.selectSuitableJRE(instanceId);
        if (cancelled) return;
        if (s1.status !== "success") {
          setErrorText(s1.details || s1.message);
          return;
        }

        setStatusText(t("LaunchModal.step2", { defaultValue: "Validating game files..." }));
        const s2 = await LaunchService.validateGameFiles();
        if (cancelled) return;
        if (s2.status !== "success") {
          setErrorText(s2.details || s2.message);
          return;
        }

        setStatusText(t("LaunchModal.step3", { defaultValue: "Verifying account..." }));
        const s3 = await LaunchService.validateSelectedPlayer();
        if (cancelled) return;
        if (s3.status !== "success") {
          setErrorText(s3.details || s3.message);
          return;
        }

        setStatusText(t("LaunchModal.launching", { defaultValue: "Starting Minecraft..." }));
        const res = await LaunchService.launchGame();
        if (cancelled) return;
        if (res.status === "success") {
          toast({ title: t("LaunchModal.started", { defaultValue: "Game launched" }), status: "success" });
          onClose();
        } else {
          setErrorText(res.details || res.message);
        }
      } catch (err) {
        if (!cancelled) setErrorText(String(err));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [instanceId, onClose, selectedPlayer, t, toast]);

  return (
    <Dialog
      open
      onClose={onClose}
      title={t("LaunchPage.button.launch")}
      footer={
        <Button variant="outlined" onClick={onClose}>
          {t("General.close", { defaultValue: "Close" })}
        </Button>
      }
    >
      {errorText ? (
        <div style={{ color: "var(--md-sys-color-error)", whiteSpace: "pre-wrap" }}>
          {errorText}
        </div>
      ) : (
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0" }}>
          <CircularProgress size={22} />
          <span>{statusText}</span>
        </div>
      )}
    </Dialog>
  );
};

export const SharedModalsHost: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { config, update } = useLauncherConfig();
  const { getInstanceList } = useGlobalData();
  const { modalStates, closeSharedModal } = useSharedModals();
  const [suppressChecked, setSuppressChecked] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const instances = getInstanceList() || [];
  const filteredInstances = useMemo(
    () =>
      instances.filter((item) =>
        item.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
      ),
    [instances, searchQuery]
  );

  return (
    <>
      {modalStates.map((modal) => {
        const close = () => closeSharedModal(modal.key, modal.modalId);

        if (modal.key === "generic-confirm") {
          const {
            title,
            body,
            btnCancel,
            btnOK,
            onCancelCallback,
            onOKCallback,
            showSuppressBtn,
            suppressKey,
            closeOnEsc = true,
            closeOnOverlayClick = true,
            showCloseBtn = true,
          } = modal.params || {};

          return (
            <Dialog
              key={modal.modalId}
              open
              onClose={() => {
                if (!closeOnEsc) return;
                onCancelCallback?.();
                close();
              }}
              closeOnOverlayClick={closeOnOverlayClick}
              showCloseButton={showCloseBtn}
              title={title}
              footer={
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
                  <div>
                    {showSuppressBtn && suppressKey && (
                      <Checkbox
                        checked={suppressChecked}
                        onChange={setSuppressChecked}
                        label={t("General.dontShowAgain", { defaultValue: "Don't show again" })}
                      />
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    {btnCancel !== "" && (
                      <Button
                        variant="outlined"
                        onClick={() => {
                          onCancelCallback?.();
                          close();
                        }}
                      >
                        {btnCancel || t("General.cancel", { defaultValue: "Cancel" })}
                      </Button>
                    )}
                    <Button
                      variant="filled"
                      onClick={() => {
                        if (suppressChecked && suppressKey) {
                          const next = [...(config.suppressedDialogs || []), suppressKey];
                          update("suppressedDialogs", next);
                        }
                        onOKCallback?.();
                        close();
                      }}
                    >
                      {btnOK || t("General.ok", { defaultValue: "OK" })}
                    </Button>
                  </div>
                </div>
              }
            >
              {body}
            </Dialog>
          );
        }

        if (modal.key === "launch") {
          return (
            <LaunchModal
              key={modal.modalId}
              instanceId={modal.params?.instanceId || ""}
              onClose={close}
            />
          );
        }

        if (modal.key === "spotlight-search") {
          return (
            <Dialog
              key={modal.modalId}
              open
              onClose={close}
              title={t("HeadNavBar.navList.search")}
              maxWidth={520}
            >
              <TextField
                autoFocus
                leadingIcon={<LuSearch size={15} />}
                placeholder={t("SpotlightSearch.placeholder", {
                  defaultValue: "Search instances, pages...",
                })}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 12, maxHeight: 280, overflowY: "auto" }}>
                {filteredInstances.map((inst) => (
                  <button
                    key={inst.id}
                    type="button"
                    onClick={() => {
                      close();
                      navigate(`/instances/details/${inst.id}/overview`);
                    }}
                    style={{
                      textAlign: "left",
                      padding: "8px 12px",
                      borderRadius: "var(--md-sys-shape-corner-small)",
                      border: "none",
                      backgroundColor: "transparent",
                      color: "var(--md-sys-color-on-surface)",
                      cursor: "pointer",
                      fontSize: 13.5,
                    }}
                  >
                    {inst.name}
                  </button>
                ))}
              </div>
            </Dialog>
          );
        }

        if (modal.key === "welcome-and-terms") {
          return (
            <Dialog
              key={modal.modalId}
              open
              onClose={() => {
                update("runCount", 1);
                close();
              }}
              title="晴屿启动器 · Lumina Launcher"
              footer={
                <Button
                  variant="filled"
                  onClick={() => {
                    update("runCount", 1);
                    close();
                  }}
                >
                  {t("General.ok", { defaultValue: "Get Started" })}
                </Button>
              }
            >
              <p className="secondary-text" style={{ margin: 0 }}>
                {t("WelcomeAndTermsModal.subtitle", {
                  defaultValue: "Welcome to Lumina Launcher — bright, fast, and Material Design 3.",
                })}
              </p>
            </Dialog>
          );
        }

        return null;
      })}
    </>
  );
};
