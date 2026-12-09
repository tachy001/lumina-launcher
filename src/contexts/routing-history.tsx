import React, { createContext, useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

type RoutingHistoryContextType = {
  history: string[];
  removeHistory: (prefix: string) => void;
  replaceHistory: (src: string, tgt: string) => void;
};

const MAX_ROUTING_HISTORY = 200;

const RoutingHistoryContext = createContext<
  RoutingHistoryContextType | undefined
>(undefined);

export const RoutingHistoryContextProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [history, setHistory] = useState<string[]>([]);
  const location = useLocation();
  const asPath = `${location.pathname}${location.search}`;

  useEffect(() => {
    setHistory((prev) => {
      if (prev[prev.length - 1] === asPath) return prev;
      if (prev.length < MAX_ROUTING_HISTORY) {
        return [...prev, asPath];
      }
      return [...prev.slice(1), asPath];
    });
    if (window.logger) logger.info("Frontend navigated to:", asPath);
  }, [asPath]);

  const removeHistory = (prefix: string) => {
    setHistory((prev) => prev.filter((route) => !route.startsWith(prefix)));
  };

  const replaceHistory = (src: string, tgt: string) => {
    setHistory((prev) => prev.map((route) => route.replaceAll(src, tgt)));
  };

  return (
    <RoutingHistoryContext.Provider
      value={{ history, removeHistory, replaceHistory }}
    >
      {children}
    </RoutingHistoryContext.Provider>
  );
};

export const useRoutingHistory = (): RoutingHistoryContextType => {
  const context = useContext(RoutingHistoryContext);
  if (!context) {
    throw new Error(
      "useRoutingHistory must be used within a RoutingHistoryContextProvider"
    );
  }
  return context;
};
