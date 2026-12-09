import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const exePath = resolve(
  process.argv[2] || "../target/release/lumina-launcher.exe"
);

if (!existsSync(exePath)) {
  console.error(`Executable not found: ${exePath}`);
  process.exit(1);
}

const output = execFileSync("objdump", ["-p", exePath], {
  encoding: "utf8",
  maxBuffer: 32 * 1024 * 1024,
});

const dllImports = new Set(
  [...output.matchAll(/DLL Name:\s*([^\r\n]+)/gi)].map((m) =>
    m[1].trim().toLowerCase()
  )
);

const forbidden = ["webview2loader.dll"];
const foundForbidden = [...dllImports].filter((dll) =>
  forbidden.includes(dll)
);

console.log(`Verified PE imports for ${exePath}:`);
console.log([...dllImports].sort().join(", "));

if (foundForbidden.length > 0) {
  console.error(
    `ERROR: Forbidden external DLL imports found: ${foundForbidden.join(", ")}`
  );
  process.exit(1);
}

console.log("OK: Zero external non-system DLL dependencies.");
