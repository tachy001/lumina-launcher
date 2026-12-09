import React from "react";
import { useTranslation } from "react-i18next";
import { LuPause, LuPlay, LuRotateCcw, LuTrash2, LuX } from "react-icons/lu";
import { useTaskContext } from "@/contexts/task";
import { DownloadGroupState } from "@/models/download";
import { Button, Card, EmptyState, IconButton, LinearProgress, Tag } from "@/ui";

export const DownloadsPage: React.FC = () => {
  const { t } = useTranslation();
  const {
    tasks,
    handleCancelDownloadGroup,
    handlePauseDownloadGroup,
    handleResumeDownloadGroup,
    handleRetryDownloadGroup,
    handleClearDownloadHistory,
  } = useTaskContext();

  return (
    <div className="content-full-y" style={{ maxWidth: 960, margin: "0 auto" }}>
      <Card variant="glass" padding={20}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <div style={{ fontSize: 18, fontWeight: 600 }}>
            {t("DownloadsPage.title", { defaultValue: "Downloads" })}
          </div>
          {tasks.length > 0 && (
            <Button
              size="sm"
              variant="outlined"
              leftIcon={<LuTrash2 size={14} />}
              onClick={handleClearDownloadHistory}
            >
              {t("DownloadsPage.clearHistory", { defaultValue: "Clear" })}
            </Button>
          )}
        </div>

        {tasks.length === 0 ? (
          <EmptyState
            title={t("DownloadsPage.empty", { defaultValue: "No active downloads" })}
            description={t("DownloadsPage.emptyDesc", {
              defaultValue: "Game installations and mod downloads will appear here.",
            })}
          />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {tasks.map((group) => (
              <Card key={group.id} variant="elevated" padding={14}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    marginBottom: 8,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{group.name}</div>
                    <div className="secondary-text" style={{ fontSize: 12 }}>
                      {group.stats.done}/{group.stats.total}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <Tag tone={group.state === DownloadGroupState.Finished ? "success" : "primary"}>
                      {group.state}
                    </Tag>
                    {group.state === DownloadGroupState.Paused ? (
                      <IconButton
                        size="sm"
                        icon={<LuPlay size={14} />}
                        label="Resume"
                        onClick={() => handleResumeDownloadGroup(group.id)}
                      />
                    ) : group.state !== DownloadGroupState.Finished ? (
                      <IconButton
                        size="sm"
                        icon={<LuPause size={14} />}
                        label="Pause"
                        onClick={() => handlePauseDownloadGroup(group.id)}
                      />
                    ) : null}
                    {group.error && (
                      <IconButton
                        size="sm"
                        icon={<LuRotateCcw size={14} />}
                        label="Retry"
                        onClick={() => handleRetryDownloadGroup(group.id)}
                      />
                    )}
                    <IconButton
                      size="sm"
                      icon={<LuX size={14} />}
                      label="Cancel"
                      onClick={() => handleCancelDownloadGroup(group.id)}
                    />
                  </div>
                </div>
                <LinearProgress value={group.progress ?? 0} />
              </Card>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
