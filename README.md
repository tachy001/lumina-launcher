# 晴屿启动器 · Lumina Launcher

A bright, modern, high-performance cross-platform Minecraft launcher built with **Tauri 2 (Rust)** and **Next.js / React**.

## Highlights

- **Bright Sunlit UI**: Default light-mode frosted cloud-white glass aesthetic with `Meadow` and `CloudIsles` scenic wallpapers, smooth Material 3 emphasized easing curves (`motion.ts`), and zero dark-mud overlays.
- **Resilient Download Engine (`lumina-downloader`)**: Combines HMCL-style separate metadata/file source priority & mirror rules with PCL2-style staggered concurrent source racing (`race_staggered`) and SQLite task persistence.
- **Single-File Windows Release**: Embeds `WebView2Loader.dll` directly inside `lumina-launcher.exe` with zero external DLL dependencies.
- **Full Mod Loader & Resource Support**: Vanilla, Forge, NeoForge, Fabric, Quilt, OptiFine, Cleanroom, LiteLoader, Modrinth & CurseForge discovery, `.mrpack` / `.zip` modpacks, and multi-clue crash diagnostics.

## Build

```bash
npm install
npm run build
npm run tauri build -- --no-bundle
```

## License & Acknowledgments

Licensed under **GNU General Public License v3.0 (GPL-3.0)**.

Parts of the launcher architecture and rules are derived from or inspired by **SJMCL** (`https://github.com/UNIkeEN/SJMCL`, GPL-3.0), **HMCL** (`https://hmcl.huangyuhui.net/`, GPL-3.0), and **PCL2** (`https://github.com/Hex-Dragon/PCL2`).
