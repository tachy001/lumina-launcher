import i18n from "i18next";
import React, { Suspense, lazy, useEffect } from "react";
import { initReactI18next } from "react-i18next";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { LauncherConfigContextProvider } from "@/contexts/config";
import { ExtensionHostContextProvider } from "@/contexts/extension/host";
import { GlobalDataContextProvider } from "@/contexts/global-data";
import { RoutingHistoryContextProvider } from "@/contexts/routing-history";
import { SharedModalContextProvider } from "@/contexts/shared-modal";
import { TaskContextProvider } from "@/contexts/task";
import { ToastContextProvider } from "@/contexts/toast";
import { LaunchPage } from "@/features/launch/LaunchPage";
import { SharedModalsHost } from "@/features/modals/SharedModalsHost";
import { AppShell } from "@/features/shell/AppShell";
import { localeResources } from "@/locales";
import { M3ThemeProvider } from "@/ui";
import { isProd } from "@/utils/env";
import { setupLogger } from "@/utils/logging";

const AccountsPage = lazy(() =>
  import("@/features/accounts/AccountsPage").then((m) => ({ default: m.AccountsPage }))
);
const DiscoverPage = lazy(() =>
  import("@/features/discover/DiscoverPage").then((m) => ({ default: m.DiscoverPage }))
);
const DownloadsPage = lazy(() =>
  import("@/features/downloads/DownloadsPage").then((m) => ({ default: m.DownloadsPage }))
);
const InstancesRoutes = lazy(() =>
  import("@/features/instances/InstancesPages").then((m) => ({ default: m.InstancesRoutes }))
);
const SettingsRoutes = lazy(() =>
  import("@/features/settings/SettingsPages").then((m) => ({ default: m.SettingsRoutes }))
);
const StandaloneGameLogPage = lazy(() =>
  import("@/features/standalone/StandalonePages").then((m) => ({ default: m.StandaloneGameLogPage }))
);
const StandaloneGameErrorPage = lazy(() =>
  import("@/features/standalone/StandalonePages").then((m) => ({ default: m.StandaloneGameErrorPage }))
);
const StandaloneExtensionPage = lazy(() =>
  import("@/features/standalone/StandalonePages").then((m) => ({ default: m.StandaloneExtensionPage }))
);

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
                        <Suspense fallback={null}>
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
                        </Suspense>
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
