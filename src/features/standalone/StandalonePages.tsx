import { save } from "@tauri-apps/plugin-dialog";
import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { useExtensionHost } from "@/contexts/extension/host";
import { LaunchService } from "@/services/launch";
import { Button, Card, EmptyState, Tag, TextField } from "@/ui";
import { analyzeCrashReportClues } from "@/utils/game-error";

export const StandaloneGameLogPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const launchingId = Number(searchParams.get("launchingId") || 0);
  const [keyword, setKeyword] = useState("");
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    if (launchingId) {
      LaunchService.retrieveGameLog(launchingId).then((res) => {
        if (res.status === "success") setLogs(res.data || []);
      });
    }
    const unlisten = LaunchService.onGameProcessOutput((line) => {
      setLogs((prev) => [...prev.slice(-1500), line]);
    });
    return () => unlisten();
  }, [launchingId]);

  const filtered = useMemo(
    () =>
      logs.filter((line) =>
        keyword.trim() ? line.toLowerCase().includes(keyword.toLowerCase()) : true
      ),
    [logs, keyword]
  );

  return (
    <div style={{ height: "100%", padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <div style={{ fontSize: 16, fontWeight: 600 }}>
          {t("Tauri.windowTitle.gameLog")}
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ width: 240 }}>
            <TextField
              placeholder={t("LuminaUI.standalone.filterLogs")}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
          <Button
            size="sm"
            variant="tonal"
            onClick={() => navigator.clipboard?.writeText(filtered.join("\n"))}
          >
            {t("LuminaUI.common.copy")}
          </Button>
        </div>
      </div>
      <Card variant="outlined" style={{ flex: 1, padding: 12, overflowY: "auto", fontFamily: "monospace", fontSize: 12 }}>
        {filtered.length === 0 ? (
          <EmptyState title={t("LuminaUI.standalone.waitingLogs")} />
        ) : (
          filtered.map((line, i) => <div key={i}>{line}</div>)
        )}
      </Card>
    </div>
  );
};

export const StandaloneGameErrorPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const launchingId = Number(searchParams.get("launchingId") || 0);
  const [rawLogs, setRawLogs] = useState<string[]>(
    searchParams.get("error") ? [searchParams.get("error")!] : []
  );

  useEffect(() => {
    if (!launchingId) return;
    LaunchService.retrieveGameLog(launchingId).then((res) => {
      if (res.status === "success" && res.data.length > 0) {
        setRawLogs(res.data);
      }
    });
  }, [launchingId]);

  const clues = useMemo(() => analyzeCrashReportClues(rawLogs), [rawLogs]);

  return (
    <div style={{ height: "100%", padding: 20, overflowY: "auto", display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ fontSize: 18, fontWeight: 600 }}>
        {t("Tauri.windowTitle.gameError")}
      </div>
      {clues.length > 0 && (
        <Card variant="elevated" padding={14}>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>{t("LuminaUI.standalone.crashClues")}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {clues.map((c, idx) => (
              <Tag key={idx} tone="warning">
                {String(c)}
              </Tag>
            ))}
          </div>
        </Card>
      )}
      <Card variant="outlined" padding={14} style={{ fontFamily: "monospace", fontSize: 12, whiteSpace: "pre-wrap", maxHeight: 320, overflowY: "auto" }}>
        {rawLogs.join("\n") || t("LuminaUI.standalone.noCrashDetails")}
      </Card>
      <div style={{ display: "flex", gap: 8 }}>
        {launchingId > 0 && (
          <Button
            variant="filled"
            onClick={async () => {
              const dest = await save({ defaultPath: `crash-report-${launchingId}.zip` });
              if (dest) await LaunchService.exportGameCrashInfo(launchingId, dest);
            }}
          >
            {t("LuminaUI.standalone.exportCrash")}
          </Button>
        )}
        <Button variant="tonal" onClick={() => window.close()}>
          {t("LuminaUI.common.close")}
        </Button>
      </div>
    </div>
  );
};

export const StandaloneExtensionPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const { renderStandaloneExtensionPage } = useExtensionHost() as any;
  const identifier = searchParams.get("identifier") || "";
  const routePath = searchParams.get("routePath") || "";

  if (typeof renderStandaloneExtensionPage === "function") {
    return <>{renderStandaloneExtensionPage(identifier, routePath)}</>;
  }

  return (
    <div style={{ padding: 24 }}>
      <EmptyState
        title={identifier || t("LuminaUI.standalone.unknownExtension")}
        description={routePath}
      />
    </div>
  );
};
