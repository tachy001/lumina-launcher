import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type M3ColorMode = "light" | "dark";

export interface M3SeedPalette {
  id: string;
  label: string;
  swatch: string;
  light: Record<string, string>;
  dark: Record<string, string>;
}

export const M3_SEED_PALETTES: Record<string, M3SeedPalette> = {
  blue: {
    id: "blue",
    label: "Sky Lumina",
    swatch: "#1a68d1",
    light: {
      "--md-sys-color-primary": "#1a68d1",
      "--md-sys-color-on-primary": "#ffffff",
      "--md-sys-color-primary-container": "#d8e2ff",
      "--md-sys-color-on-primary-container": "#001a41",
      "--md-sys-color-secondary": "#535e78",
      "--md-sys-color-on-secondary": "#ffffff",
      "--md-sys-color-secondary-container": "#d8e2ff",
      "--md-sys-color-on-secondary-container": "#101b32",
    },
    dark: {
      "--md-sys-color-primary": "#adc6ff",
      "--md-sys-color-on-primary": "#002e69",
      "--md-sys-color-primary-container": "#004494",
      "--md-sys-color-on-primary-container": "#d8e2ff",
      "--md-sys-color-secondary": "#bbc6e4",
      "--md-sys-color-on-secondary": "#253048",
      "--md-sys-color-secondary-container": "#3b4760",
      "--md-sys-color-on-secondary-container": "#d8e2ff",
    },
  },
  teal: {
    id: "teal",
    label: "Lagoon Teal",
    swatch: "#006a66",
    light: {
      "--md-sys-color-primary": "#006a66",
      "--md-sys-color-on-primary": "#ffffff",
      "--md-sys-color-primary-container": "#9cf1ec",
      "--md-sys-color-on-primary-container": "#00201e",
      "--md-sys-color-secondary": "#4a6361",
      "--md-sys-color-on-secondary": "#ffffff",
      "--md-sys-color-secondary-container": "#cce8e5",
      "--md-sys-color-on-secondary-container": "#051f1e",
    },
    dark: {
      "--md-sys-color-primary": "#80d5d0",
      "--md-sys-color-on-primary": "#003735",
      "--md-sys-color-primary-container": "#00504d",
      "--md-sys-color-on-primary-container": "#9cf1ec",
      "--md-sys-color-secondary": "#b1ccc9",
      "--md-sys-color-on-secondary": "#1c3533",
      "--md-sys-color-secondary-container": "#324b49",
      "--md-sys-color-on-secondary-container": "#cce8e5",
    },
  },
  green: {
    id: "green",
    label: "Meadow Green",
    swatch: "#2e6b2b",
    light: {
      "--md-sys-color-primary": "#2e6b2b",
      "--md-sys-color-on-primary": "#ffffff",
      "--md-sys-color-primary-container": "#b0f4a3",
      "--md-sys-color-on-primary-container": "#002202",
      "--md-sys-color-secondary": "#53634e",
      "--md-sys-color-on-secondary": "#ffffff",
      "--md-sys-color-secondary-container": "#d6e8ce",
      "--md-sys-color-on-secondary-container": "#111f0f",
    },
    dark: {
      "--md-sys-color-primary": "#95d78a",
      "--md-sys-color-on-primary": "#003906",
      "--md-sys-color-primary-container": "#135215",
      "--md-sys-color-on-primary-container": "#b0f4a3",
      "--md-sys-color-secondary": "#baccb3",
      "--md-sys-color-on-secondary": "#263422",
      "--md-sys-color-secondary-container": "#3c4b37",
      "--md-sys-color-on-secondary-container": "#d6e8ce",
    },
  },
  purple: {
    id: "purple",
    label: "Iris Violet",
    swatch: "#6750a4",
    light: {
      "--md-sys-color-primary": "#6750a4",
      "--md-sys-color-on-primary": "#ffffff",
      "--md-sys-color-primary-container": "#eaddff",
      "--md-sys-color-on-primary-container": "#21005d",
      "--md-sys-color-secondary": "#625b71",
      "--md-sys-color-on-secondary": "#ffffff",
      "--md-sys-color-secondary-container": "#e8def8",
      "--md-sys-color-on-secondary-container": "#1d192b",
    },
    dark: {
      "--md-sys-color-primary": "#d0bcff",
      "--md-sys-color-on-primary": "#381e72",
      "--md-sys-color-primary-container": "#4f378b",
      "--md-sys-color-on-primary-container": "#eaddff",
      "--md-sys-color-secondary": "#ccc2dc",
      "--md-sys-color-on-secondary": "#332d41",
      "--md-sys-color-secondary-container": "#4a4458",
      "--md-sys-color-on-secondary-container": "#e8def8",
    },
  },
  orange: {
    id: "orange",
    label: "Sunlit Amber",
    swatch: "#9c4400",
    light: {
      "--md-sys-color-primary": "#9c4400",
      "--md-sys-color-on-primary": "#ffffff",
      "--md-sys-color-primary-container": "#ffdbca",
      "--md-sys-color-on-primary-container": "#331100",
      "--md-sys-color-secondary": "#765848",
      "--md-sys-color-on-secondary": "#ffffff",
      "--md-sys-color-secondary-container": "#ffdbca",
      "--md-sys-color-on-secondary-container": "#2b160a",
    },
    dark: {
      "--md-sys-color-primary": "#ffb68e",
      "--md-sys-color-on-primary": "#542100",
      "--md-sys-color-primary-container": "#773200",
      "--md-sys-color-on-primary-container": "#ffdbca",
      "--md-sys-color-secondary": "#e6beaa",
      "--md-sys-color-on-secondary": "#432b1d",
      "--md-sys-color-secondary-container": "#5c4132",
      "--md-sys-color-on-secondary-container": "#ffdbca",
    },
  },
  pink: {
    id: "pink",
    label: "Sakura Rose",
    swatch: "#9c3c65",
    light: {
      "--md-sys-color-primary": "#9c3c65",
      "--md-sys-color-on-primary": "#ffffff",
      "--md-sys-color-primary-container": "#ffd9e4",
      "--md-sys-color-on-primary-container": "#3e0020",
      "--md-sys-color-secondary": "#745661",
      "--md-sys-color-on-secondary": "#ffffff",
      "--md-sys-color-secondary-container": "#ffd9e4",
      "--md-sys-color-on-secondary-container": "#2b151e",
    },
    dark: {
      "--md-sys-color-primary": "#ffb0cd",
      "--md-sys-color-on-primary": "#610b36",
      "--md-sys-color-primary-container": "#7e244d",
      "--md-sys-color-on-primary-container": "#ffd9e4",
      "--md-sys-color-secondary": "#e3bdc9",
      "--md-sys-color-on-secondary": "#422933",
      "--md-sys-color-secondary-container": "#5b3f49",
      "--md-sys-color-on-secondary-container": "#ffd9e4",
    },
  },
};

interface M3ThemeContextValue {
  colorMode: M3ColorMode;
  setColorMode: (mode: M3ColorMode) => void;
  toggleColorMode: () => void;
  seedColor: string;
  setSeedColor: (seed: string) => void;
}

const M3ThemeContext = createContext<M3ThemeContextValue | undefined>(
  undefined
);

export const M3ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [colorMode, setColorMode] = useState<M3ColorMode>("light");
  const [seedColor, setSeedColor] = useState<string>("blue");

  const toggleColorMode = useCallback(() => {
    setColorMode((prev) => (prev === "light" ? "dark" : "light"));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", colorMode);
    root.style.colorScheme = colorMode;

    const palette = M3_SEED_PALETTES[seedColor] ?? M3_SEED_PALETTES.blue;
    const vars = colorMode === "dark" ? palette.dark : palette.light;
    Object.entries(vars).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
  }, [colorMode, seedColor]);

  const value = useMemo(
    () => ({
      colorMode,
      setColorMode,
      toggleColorMode,
      seedColor,
      setSeedColor,
    }),
    [colorMode, toggleColorMode, seedColor]
  );

  return (
    <M3ThemeContext.Provider value={value}>{children}</M3ThemeContext.Provider>
  );
};

export const useM3Theme = () => {
  const ctx = useContext(M3ThemeContext);
  if (!ctx) {
    throw new Error("useM3Theme must be used within M3ThemeProvider");
  }
  return ctx;
};
