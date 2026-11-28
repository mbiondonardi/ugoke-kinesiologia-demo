import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const apiDir = path.resolve(__dirname, "..");
const rootDir = path.resolve(apiDir, "..");
const frontendDir = path.join(rootDir, "frontend");
const capacitacionDir = path.join(rootDir, "capacitacion");
const apiPublicDir = path.join(apiDir, "public");
const apiCapacitacionPublicDir = path.join(apiPublicDir, "capacitacion");
const npmExecPath = process.env.npm_execpath;

function runNpm(args, description) {
  const command = npmExecPath || (process.platform === "win32" ? "npm.cmd" : "npm");
  const commandArgs = npmExecPath ? [command, ...args] : args;
  const runner = npmExecPath ? process.execPath : command;
  const result = spawnSync(runner, commandArgs, { stdio: "inherit" });
  if (result.error) {
    throw new Error(`${description} falló: ${result.error.message}`);
  }
  if (result.status !== 0) {
    throw new Error(`${description} falló con código ${result.status ?? "desconocido"}`);
  }
}

function ensureInstalled(dir, label) {
  if (fs.existsSync(path.join(dir, "node_modules"))) {
    return;
  }
  const lockFile = path.join(dir, "package-lock.json");
  if (fs.existsSync(lockFile)) {
    runNpm(["ci", "--include=dev", "--prefix", dir], `npm ci de ${label}`);
  } else {
    runNpm(["install", "--include=dev", "--prefix", dir], `npm install de ${label}`);
  }
}

if (fs.existsSync(path.join(frontendDir, "package.json"))) {
  ensureInstalled(frontendDir, "frontend");
  runNpm(
    [
      "run",
      "build",
      "--prefix",
      frontendDir,
      "--",
      "--outDir",
      apiPublicDir,
      "--emptyOutDir",
    ],
    "build de frontend Ugoke"
  );
} else {
  console.log("⚠️ Frontend no encontrado en ../frontend. Se omite build frontend.");
}

if (fs.existsSync(path.join(capacitacionDir, "package.json"))) {
  ensureInstalled(capacitacionDir, "capacitacion");
  runNpm(
    [
      "run",
      "build",
      "--prefix",
      capacitacionDir,
      "--",
      "--outDir",
      apiCapacitacionPublicDir,
      "--emptyOutDir",
    ],
    "build de Plan de Capacitación Web"
  );
} else {
  console.log("⚠️ Plan de Capacitación no encontrado en ../capacitacion. Se omite build.");
}
