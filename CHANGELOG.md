# Changelog

## v2.0.0 — Vite 6 + React 19 + Pure Material Design 3
- **Architecture**: Migrated from Next.js static export + React 18 + Chakra UI v2 to **Vite 6 + React 19 + React Router v7**.
- **Pure Material Design 3 (`src/ui/`)**: Built a dedicated MD3 component library (`Button`, `ExtendedFab`, `Card`, `Surface`, `Dialog`, `TextField`, `Select`, `Switch`, `Slider`, `Chip`, `Tabs`, `SegmentedButton`, `Snackbar`, `OptionRow`, `Menu`, `Tooltip`) with 6 dynamic tonal seed palettes and full Light/Dark support.
- **Modular Feature Structure (`src/features/`)**: Reorganized all pages into clean domain modules (`shell`, `launch`, `instances`, `accounts`, `discover`, `downloads`, `settings`, `modals`, `standalone`).
- **Repository Cleanup**: Removed legacy HMCL/Aster/egui artifacts, unused media, and obsolete scripts.

## v1.0.0 — Initial Lumina Launcher Release
- Rebranded and refactored to **晴屿启动器 · Lumina Launcher**.
- Embedded `WebView2Loader.dll` directly into `lumina-launcher.exe` for single-file Windows distribution.
- Upgraded download engine (`lumina-downloader`) with staggered concurrent source racing (`race_staggered`) and separate metadata/file source priority.
- Enhanced multi-clue game crash diagnostics.
