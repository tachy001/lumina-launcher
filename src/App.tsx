import i18n from "i18next";
import React, { useEffect } from "react";
import { initReactI18next } from "react-i18next";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { LauncherConfigContextProvider } from "@/contexts/config";
import { ExtensionHostContextProvider } from "@/contexts/extension/host";
import { GlobalDataContextProvider } from "@/contexts/global-data";
import { RoutingHistoryContextProvider } from "@/contexts/routing-history";
import { SharedModalContextProvider } from "@/contexts/shared-modal";
import { TaskContextProvider } from "@/contexts/task";
import { ToastContextProvider } from "@/contexts/toast";
import { AccountsPage } from "@/features/accounts/AccountsPage";
import { DiscoverPage } from "@/features/discover/DiscoverPage";
import { DownloadsPage } from "@/features/downloads/DownloadsPage";
import { InstancesRoutes } from "@/features/instances/InstancesPages";
import { LaunchPage } from "@/features/launch/LaunchPage";
import { SharedModalsHost } from "@/features/modals/SharedModalsHost";
import { SettingsRoutes } from "@/features/settings/SettingsPages";
import { AppShell } from "@/features/shell/AppShell";
import {
  StandaloneExtensionPage,
  StandaloneGameErrorPage,
  StandaloneGameLogPage,
} from "@/features/standalone/StandalonePages";
import { localeResources } from "@/locales";
import { M3ThemeProvider } from "@/ui";
import { isProd } from "@/utils/env";
import { setupLogger } from "@/utils/logging";

i18n.use(initReactI18next).init({
  resources: localeResources,
  fallbackLng: "en",
  lng: "zh-Hans",
  interpolation: {
    escapeValue: false,
  },
});

export const App: React.FC = () => {
  useEffect(() => {
    setupLogger();

    if (isProd) {
      document.addEventListener("contextmenu", (event) => {
        event.preventDefault();
      });
    }

    const onKeyDown = (event: KeyboardEvent) => {
      const disabledShortcuts =
        ["F3", "F5", "F7"].includes(event.key) ||
        (event.shiftKey && event.key === "Escape") ||
        (event.altKey && ["ArrowLeft", "ArrowRight"].includes(event.key)) ||
        (event.ctrlKey && ["H", "Q"].includes(event.key.toUpperCase())) ||
        ((event.ctrlKey || event.metaKey) &&
          ["F", "G", "J", "P", "R", "U"].includes(event.key.toUpperCase()));
      if (disabledShortcuts) event.preventDefault();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <M3ThemeProvider>
      <BrowserRouter>
        <ToastContextProvider>
          <RoutingHistoryContextProvider>
            <LauncherConfigContextProvider>
              <GlobalDataContextProvider>
                <SharedModalContextProvider>
                  <TaskContextProvider>
                    <ExtensionHostContextProvider>
                      <AppShell>
                        <Routes>
                          <Route path="/" element={<Navigate to="/launch" replace />} />
                          <Route path="/launch" element={<LaunchPage />} />
                          <Route path="/instances/*" element={<InstancesRoutes />} />
                          <Route path="/accounts" element={<AccountsPage />} />
                          <Route path="/discover/*" element={<DiscoverPage />} />
                          <Route path="/downloads" element={<DownloadsPage />} />
                          <Route path="/settings/*" element={<SettingsRoutes />} />
                          <Route path="/standalone/game-log" element={<StandaloneGameLogPage />} />
                          <Route path="/standalone/game-error" element={<StandaloneGameErrorPage />} />
                          <Route path="/standalone/extension" element={<StandaloneExtensionPage />} />
                          <Route path="*" element={<Navigate to="/launch" replace />} />
                        </Routes>
                      </AppShell>
                      <SharedModalsHost />
                    </ExtensionHostContextProvider>
                  </TaskContextProvider>
                </SharedModalContextProvider>
              </GlobalDataContextProvider>
            </LauncherConfigContextProvider>
          </RoutingHistoryContextProvider>
        </ToastContextProvider>
      </BrowserRouter>
    </M3ThemeProvider>
  );
};

export default App;
