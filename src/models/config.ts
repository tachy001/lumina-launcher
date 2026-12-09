import { BuildType } from "@/enums/misc";
import type { HomeWidgetStateTuple } from "@/models/extension";

export interface GameConfig {
  gameJava: {
    auto: boolean;
    execPath: string;
  };
  gameServer: {
    autoJoin: boolean;
    serverUrl: string;
  };
  gameWindow: {
    resolution: {
      width: number;
      height: number;
      fullscreen: boolean;
    };
    customTitle: string;
    customInfo: string;
  };
  performance: {
    autoMemAllocation: boolean;
    maxMemAllocation: number;
    processPriority: string;
  };
  versionIsolation: boolean;
  launcherVisibility: string;
  displayGameLog: boolean;
  advancedOptions: {
    enabled: boolean;
  };
  advanced: {
    graphics: {
      api: string;
      renderer: string;
    };
    customCommands: {
      minecraftArgument: string;
      precallCommand: string;
      wrapperLauncher: string;
      postExitCommand: string;
    };
    proxy: {
      enabled: boolean;
      selectedType: string;
      host: string;
      port: number;
    };
    jvm: {
      garbageCollector: string;
      javaPermanentGenerationSpace: number;
      environmentVariable: string;
      args: string;
    };
    workaround: {
      gameFileValidatePolicy: string;
      autoCloseGameCrashWindow: string;
      noJvmArgs: boolean;
      dontCheckJvmValidity: boolean;
      dontPatchNatives: boolean;
      useLwjglUnsafeAgent: boolean;
      useCustomAuthlibInjector: {
        enabled: boolean;
        path: string;
      };
      useNativeGlfw: boolean;
      useNativeOpenal: boolean;
    };
  };
}

export interface GameDirectory {
  name: string;
  dir: string;
}

export interface LauncherConfig {
  basicInfo: {
    launcherVersion: string;
    platform: string;
    arch: string;
    osType: string;
    platformVersion: string;
    exeSha256: string;
    isPortable: boolean;
    isExePathAvailable: boolean;
    isChinaMainlandIp: boolean;
    allowFullLoginFeature: boolean;
    // Build metadata, sourced from compile-time constants injected by build.rs.
    buildType: BuildType;
    buildCommitSha: string;
  };
  mocked: boolean;
  runCount: number;
  lastRunExitedNormally: boolean;
  appearance: {
    theme: {
      primaryColor: string;
      colorMode: "light" | "dark" | "system";
      useLiquidGlassDesign: boolean;
      headNavStyle: "standard" | "simplified" | "adaptive";
    };
    font: {
      fontFamily: string;
      logFontFamily: string;
      fontSize: number;
    };
    background: {
      choice: string;
      randomCustom: boolean;
      autoDarken: boolean;
    };
    accessibility: {
      invertColors: boolean;
      enhanceContrast: boolean;
      reduceMotion: boolean;
    };
  };
  download: {
    source: {
      strategy: string;
    };
    transmission: {
      autoConcurrent: boolean;
      concurrentCount: number;
      enableSpeedLimit: boolean;
      speedLimitValue: number;
    };
    cache: {
      directory: string;
    };
    proxy: {
      enabled: boolean;
      selectedType: string;
      host: string;
      port: number;
    };
  };
  general: {
    general: {
      language: string;
    };
    functionality: {
      discoverPage: string;
      instancesNavType: string;
      launchPageQuickSwitch: boolean;
      autoDownloadJava: boolean;
      resourceTranslation: boolean;
      translatedFilenamePrefix: boolean;
      skipFirstScreenOptions: boolean;
    };
    advanced: {
      autoPurgeLauncherLogs: boolean;
    };
  };
  intelligence: {
    mcpServer: {
      launcher: {
        enabled: boolean;
        port: number;
      };
    };
  };
  extension: {
    enabled: string[];
    homeWidgetState: HomeWidgetStateTuple[];
  };
  localGameDirectories: GameDirectory[];
  globalGameConfig: GameConfig;
  discoverSourceEndpoints: [string, boolean][];
  extraJavaPaths: string[];
  suppressedDialogs: string[];
  states: {
    shared: {
      selectedPlayerId: string;
      selectedInstanceId: string;
    };
    accountsPage: {
      viewType: string;
    };
    allInstancesPage: {
      sortBy: string;
      viewType: string;
    };
    gameVersionSelector: {
      gameTypes: string[];
    };
    instanceModsPage: {
      accordionStates: [boolean, boolean];
    };
    instanceResourcePacksPage: {
      accordionStates: [boolean, boolean];
    };
    instanceWorldsPage: {
      accordionStates: [boolean, boolean];
    };
    instanceShaderPacksPage: {
      accordionStates: [boolean, boolean];
    };
  };
}

export const defaultConfig: LauncherConfig = {
  mocked: true,
  runCount: 0,
  lastRunExitedNormally: true,
  basicInfo: {
    launcherVersion: "1.0.0",
    platform: "windows",
    arch: "x86_64",
    osType: "windows",
    platformVersion: "10.0.22631",
    exeSha256: "",
    isPortable: true,
    isExePathAvailable: true,
    isChinaMainlandIp: false,
    allowFullLoginFeature: true,
    buildType: BuildType.Release,
    buildCommitSha: "",
  },
  appearance: {
    theme: {
      primaryColor: "blue",
      colorMode: "light",
      useLiquidGlassDesign: true,
      headNavStyle: "adaptive",
    },
    font: {
      fontFamily: "%built-in",
      logFontFamily: "%built-in",
      fontSize: 100,
    },
    background: {
      choice: "%built-in:Horizon",
      randomCustom: false,
      autoDarken: false,
    },
    accessibility: {
      invertColors: false,
      enhanceContrast: false,
      reduceMotion: false,
    },
  },
  download: {
    source: {
      strategy: "auto",
    },
    transmission: {
      autoConcurrent: true,
      concurrentCount: 64,
      enableSpeedLimit: false,
      speedLimitValue: 1024,
    },
    cache: {
      directory: "",
    },
    proxy: {
      enabled: false,
      selectedType: "http",
      host: "127.0.0.1",
      port: 7890,
    },
  },
  general: {
    general: {
      language: "zh-Hans",
    },
    functionality: {
      discoverPage: "on",
      instancesNavType: "instance",
      launchPageQuickSwitch: true,
      autoDownloadJava: true,
      resourceTranslation: true,
      translatedFilenamePrefix: true,
      skipFirstScreenOptions: true,
    },
    advanced: {
      autoPurgeLauncherLogs: true,
    },
  },
  intelligence: {
    mcpServer: {
      launcher: {
        enabled: true,
        port: 18970,
      },
    },
  },
  extension: {
    enabled: [],
    homeWidgetState: [],
  },
  localGameDirectories: [{ name: "Current", dir: ".minecraft/" }],
  globalGameConfig: {} as GameConfig,
  discoverSourceEndpoints: [],
  extraJavaPaths: [],
  suppressedDialogs: [],
  states: {
    shared: {
      selectedPlayerId: "",
      selectedInstanceId: "",
    },
    accountsPage: {
      viewType: "grid",
    },
    allInstancesPage: {
      sortBy: "versionAsc",
      viewType: "list",
    },
    gameVersionSelector: {
      gameTypes: ["release"],
    },
    instanceModsPage: {
      accordionStates: [false, true],
    },
    instanceResourcePacksPage: {
      accordionStates: [true, true],
    },
    instanceWorldsPage: {
      accordionStates: [true, true],
    },
    instanceShaderPacksPage: {
      accordionStates: [true, true],
    },
  },
};

export interface VersionMetaInfo {
  version: string;
  fileName: string;
  releaseNotes?: string;
  publishedAt?: string;
}

// empty release meta info indicating up-to-date or error.
export const defaultVersionMetaInfo: VersionMetaInfo = {
  version: "",
  fileName: "",
};
