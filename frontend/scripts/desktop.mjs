import { spawn, spawnSync } from "node:child_process";
import { access, copyFile, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(scriptDir, "..");
const repositoryDir = path.resolve(frontendDir, "..");
const backendDir = path.join(repositoryDir, "backend");
const resourcesDir = path.join(frontendDir, "resources");
const runtimeDir = path.join(resourcesDir, "runtime");
const nodeModulesDir = path.join(frontendDir, "node_modules");

function run(command, args, cwd) {
  const isWindowsScript =
    process.platform === "win32" && /\.(cmd|bat)$/i.test(command);
  const executable = isWindowsScript
    ? process.env.ComSpec ?? "cmd.exe"
    : command;
  const commandArgs = isWindowsScript
    ? ["/d", "/s", "/c", [command, ...args].join(" ")]
    : args;
  const result = spawnSync(executable, commandArgs, {
    cwd,
    stdio: "inherit",
  });

  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    throw new Error(`${command} exited with status ${result.status ?? "unknown"}`);
  }
}

async function resolveJlink() {
  const executable = process.platform === "win32" ? "jlink.exe" : "jlink";
  if (process.env.JAVA_HOME) {
    const candidate = path.join(process.env.JAVA_HOME, "bin", executable);
    try {
      await access(candidate);
      return candidate;
    } catch {
      // Fall back to the executable available on PATH.
    }
  }
  return executable;
}

async function createWindowsIcon() {
  const sharpModule = await import("sharp");
  const sharp = sharpModule.default;
  const iconDirectory = path.join(frontendDir, "build");
  await mkdir(iconDirectory, { recursive: true });

  const png = await sharp(path.join(frontendDir, "public", "favicon.svg"))
    .resize(256, 256)
    .png()
    .toBuffer();
  const icoHeader = Buffer.alloc(22);
  icoHeader.writeUInt16LE(1, 2);
  icoHeader.writeUInt16LE(1, 4);
  icoHeader.writeUInt8(0, 6);
  icoHeader.writeUInt8(0, 7);
  icoHeader.writeUInt16LE(1, 10);
  icoHeader.writeUInt16LE(32, 12);
  icoHeader.writeUInt32LE(png.length, 14);
  icoHeader.writeUInt32LE(icoHeader.length, 18);

  await writeFile(path.join(iconDirectory, "icon.ico"), Buffer.concat([icoHeader, png]));
}

async function prepareDesktopResources() {
  const wrapper = process.platform === "win32" ? "mvnw.cmd" : "./mvnw";
  run(wrapper, ["-DskipTests", "package"], backendDir);

  const jarPath = path.join(backendDir, "target", "gestorgastos-0.0.1-SNAPSHOT.jar");
  try {
    await access(jarPath);
  } catch {
    throw new Error(`No se encontro el backend empaquetado: ${jarPath}`);
  }

  await mkdir(path.join(resourcesDir, "backend"), { recursive: true });
  await copyFile(jarPath, path.join(resourcesDir, "backend", "gestorgastos.jar"));

  await rm(runtimeDir, { recursive: true, force: true });
  run(
    await resolveJlink(),
    [
      "--add-modules",
      "ALL-MODULE-PATH",
      "--bind-services",
      "--strip-debug",
      "--no-header-files",
      "--no-man-pages",
      "--output",
      runtimeDir,
    ],
    repositoryDir,
  );

  await copyFile(
    path.join(repositoryDir, ".env.electron.example"),
    path.join(resourcesDir, ".env.electron.example"),
  );
  await createWindowsIcon();

  const javaExecutable = path.join(
    runtimeDir,
    "bin",
    process.platform === "win32" ? "java.exe" : "java",
  );
  try {
    await access(javaExecutable);
  } catch {
    throw new Error(`jlink no genero el ejecutable esperado: ${javaExecutable}`);
  }
}

function startProcess(command, args, cwd) {
  return spawn(command, args, {
    cwd,
    stdio: "inherit",
    windowsHide: true,
  });
}

async function waitForProcess(process, label) {
  return new Promise((resolve, reject) => {
    process.once("error", reject);
    process.once("exit", (code, signal) => {
      if (code === 0 || signal) {
        resolve(code ?? 0);
      } else {
        reject(new Error(`${label} exited with status ${code}`));
      }
    });
  });
}

async function waitForVite(viteProcess) {
  const timeoutAt = Date.now() + 30_000;
  while (Date.now() < timeoutAt) {
    if (viteProcess.exitCode !== null) {
      throw new Error("Vite se cerro antes de estar disponible.");
    }
    try {
      const response = await fetch("http://127.0.0.1:5173");
      if (response.ok) {
        return;
      }
    } catch {
      // Vite is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("Vite no estuvo disponible en http://127.0.0.1:5173.");
}

async function runDesktopDev() {
  const viteCli = path.join(nodeModulesDir, "vite", "bin", "vite.js");
  const electronExecutable = path.join(
    nodeModulesDir,
    "electron",
    "dist",
    process.platform === "win32" ? "electron.exe" : "electron",
  );

  const viteProcess = startProcess(
    process.execPath,
    [viteCli, "--mode", "electron", "--host", "127.0.0.1", "--strictPort"],
    frontendDir,
  );
  let electronProcess;
  const shutdown = () => {
    electronProcess?.kill();
    viteProcess.kill();
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);

  try {
    await waitForVite(viteProcess);
    electronProcess = startProcess(electronExecutable, [frontendDir], frontendDir);
    await waitForProcess(electronProcess, "Electron");
  } finally {
    process.removeListener("SIGINT", shutdown);
    process.removeListener("SIGTERM", shutdown);
    shutdown();
  }
}

async function buildDesktop() {
  const tscCli = path.join(nodeModulesDir, "typescript", "bin", "tsc");
  const viteCli = path.join(nodeModulesDir, "vite", "bin", "vite.js");
  run(process.execPath, [tscCli, "-b"], frontendDir);
  run(process.execPath, [viteCli, "build", "--mode", "electron"], frontendDir);

  const builderCli = path.join(nodeModulesDir, "electron-builder", "cli.js");
  run(process.execPath, [builderCli, "--win", "nsis"], frontendDir);
}

async function main() {
  const command = process.argv[2];
  if (command !== "dev" && command !== "build") {
    throw new Error("Uso: npm run desktop:dev | npm run desktop:build");
  }

  await mkdir(resourcesDir, { recursive: true });
  await prepareDesktopResources();

  if (command === "dev") {
    await runDesktopDev();
  } else {
    await buildDesktop();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
