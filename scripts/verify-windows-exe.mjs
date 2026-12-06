import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const exePath =
  process.argv[2] ||
  path.resolve("..", "target", "release", "lumina-launcher.exe");

if (!existsSync(exePath)) {
  console.error(`Executable not found: ${exePath}`);
  process.exit(1);
}

const output = execFileSync("objdump", ["-p", exePath], { encoding: "utf8" });
const dlls = [...output.matchAll(/DLL Name:\s*([^\r\n]+)/g)]
  .map((m) => m[1].trim().toLowerCase())
  .filter((v, i, a) => a.indexOf(v) === i)
  .sort();

console.log(`Verified ${exePath} (${dlls.length} imported DLLs):`);
for (const dll of dlls) {
  console.log(`  - ${dll}`);
}

const forbidden = dlls.filter(
  (d) =>
    d.includes("webview2loader") ||
    (!d.startsWith("api-ms-win-") &&
      ![
        "advapi32.dll",
        "bcrypt.dll",
        "bcryptprimitives.dll",
        "comctl32.dll",
        "dwmapi.dll",
        "gdi32.dll",
        "imm32.dll",
        "iphlpapi.dll",
        "kernel32.dll",
        "ntdll.dll",
        "ole32.dll",
        "oleaut32.dll",
        "shell32.dll",
        "shlwapi.dll",
        "user32.dll",
        "ws2_32.dll",
      ].includes(d))
);

if (forbidden.length > 0) {
  console.error("Forbidden non-system DLL imports found:", forbidden);
  process.exit(1);
}

console.log("PASS: Zero external or WebView2Loader.dll imports.");
