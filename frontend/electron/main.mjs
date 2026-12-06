import { app, BrowserWindow, dialog } from "electron";
import { createReadStream, closeSync, existsSync, mkdirSync, openSync, promises as fs } from "node:fs";
import { createServer, request } from "node:http";
import net from "node:net";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const backendHost = "127.0.0.1";
const backendPort = 8080;
const backendAddress = `${backendHost}:${backendPort}`;
const backendStartTimeoutMs = 60_000;

const contentTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".ico", "image/x-icon"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".png", "image/png"],
  [".svg", "image/svg+xml"],
  [".webp", "image/webp"],
]);

let backendProcess;
let rendererServer;
let isQuitting = false;

app.setName("GestorGastos");
app.setAppUserModelId("com.luchersol.gestorgastos");

function getResourceDirectory() {
  return app.isPackaged
    ? process.resourcesPath
    : path.join(appDir, "resources");
}

function getJavaExecutable(resourceDirectory) {
  return path.join(
    resourceDirectory,
    "runtime",
    "bin",
    process.platform === "win32" ? "java.exe" : "java",
  );
}

async function prepareUserData(resourceDirectory) {
  const userDataDirectory = app.getPath("userData");
  await fs.mkdir(path.join(userDataDirectory, "data"), { recursive: true });

  const envFile = path.join(userDataDirectory, ".env.electron");
  if (!existsSync(envFile)) {
    await fs.copyFile(
      path.join(resourceDirectory, ".env.electron.example"),
      envFile,
    );
  }

  return userDataDirectory;
}

function ensureBackendPortAvailable() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once("error", () => {
      reject(
        new Error(
          `El puerto ${backendPort} ya esta en uso. Cierra el otro backend y vuelve a iniciar GestorGastos.`,
        ),
      );
    });
    probe.listen(backendPort, backendHost, () => {
      probe.close((error) => (error ? reject(error) : resolve()));
    });
  });
}

function probeBackend() {
  return new Promise((resolve) => {
    const socket = net.createConnection({
      host: backendHost,
      port: backendPort,
    });
    const finish = (available) => {
      socket.destroy();
      resolve(available);
    };

    socket.setTimeout(500, () => finish(false));
    socket.once("connect", () => finish(true));
    socket.once("error", () => finish(false));
  });
}

async function waitForBackend(child, getSpawnError) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < backendStartTimeoutMs) {
    const spawnError = getSpawnError();
    if (spawnError) {
      throw spawnError;
    }
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error(
        `El backend se cerro durante el inicio. Revisa backend.log en ${app.getPath("userData")}.`,
      );
    }
    if (await probeBackend()) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }

  throw new Error(
    `El backend no respondio en ${backendAddress} tras ${backendStartTimeoutMs / 1000} segundos. Revisa backend.log en ${app.getPath("userData")}.`,
  );
}

async function startBackend(resourceDirectory, userDataDirectory) {
  const jar = path.join(resourceDirectory, "backend", "gestorgastos.jar");
  const java = getJavaExecutable(resourceDirectory);

  for (const [file, description] of [
    [jar, "JAR del backend"],
    [java, "runtime Java"],
  ]) {
    if (!existsSync(file)) {
      throw new Error(
        `No se encontro ${description}: ${file}. Vuelve a preparar la aplicacion con npm run desktop:dev o npm run desktop:build.`,
      );
    }
  }

  await ensureBackendPortAvailable();

  const logFile = path.join(userDataDirectory, "backend.log");
  const logDescriptor = openSync(logFile, "a");
  try {
    backendProcess = spawn(
      java,
      ["-jar", jar, "--spring.profiles.active=electron"],
      {
        cwd: userDataDirectory,
        stdio: ["ignore", logDescriptor, logDescriptor],
        windowsHide: true,
      },
    );
  } finally {
    closeSync(logDescriptor);
  }

  let spawnError;
  backendProcess.once("error", (error) => {
    spawnError = error;
  });
  await waitForBackend(backendProcess, () => spawnError);
  backendProcess.once("exit", (code, signal) => {
    if (!isQuitting) {
      dialog.showErrorBox(
        "Backend detenido",
        `El backend se cerro inesperadamente (${signal ?? code}). Revisa backend.log en ${userDataDirectory}.`,
      );
      app.quit();
    }
  });
}

function proxyApiRequest(incomingRequest, outgoingResponse) {
  const headers = {
    ...incomingRequest.headers,
    host: backendAddress,
  };
  delete headers.origin;

  const proxyRequest = request(
    {
      host: backendHost,
      port: backendPort,
      method: incomingRequest.method,
      path: incomingRequest.url,
      headers,
    },
    (proxyResponse) => {
      outgoingResponse.writeHead(
        proxyResponse.statusCode ?? 502,
        proxyResponse.headers,
      );
      proxyResponse.pipe(outgoingResponse);
    },
  );

  proxyRequest.once("error", () => {
    if (!outgoingResponse.headersSent) {
      outgoingResponse.writeHead(502, {
        "Content-Type": "text/plain; charset=utf-8",
      });
    }
    outgoingResponse.end("No se pudo conectar con el backend.");
  });

  incomingRequest.pipe(proxyRequest);
}

function createRendererServer(distDirectory) {
  const absoluteDistDirectory = path.resolve(distDirectory);
  let appOrigin;

  const server = createServer(async (incomingRequest, outgoingResponse) => {
    const requestUrl = new URL(incomingRequest.url ?? "/", "http://127.0.0.1");
    if (
      requestUrl.pathname === "/api" ||
      requestUrl.pathname.startsWith("/api/")
    ) {
      if (
        incomingRequest.headers["sec-fetch-site"] !== "same-origin" ||
        (incomingRequest.headers.origin &&
          incomingRequest.headers.origin !== appOrigin)
      ) {
        outgoingResponse.writeHead(403);
        outgoingResponse.end();
        return;
      }
      proxyApiRequest(incomingRequest, outgoingResponse);
      return;
    }

    if (incomingRequest.method !== "GET" && incomingRequest.method !== "HEAD") {
      outgoingResponse.writeHead(405, { Allow: "GET, HEAD" });
      outgoingResponse.end();
      return;
    }

    let decodedPath;
    try {
      decodedPath = decodeURIComponent(requestUrl.pathname);
    } catch {
      outgoingResponse.writeHead(400);
      outgoingResponse.end();
      return;
    }

    const relativePath = path.normalize(decodedPath.replace(/^[/\\]+/, ""));
    if (
      relativePath === ".." ||
      relativePath.startsWith(`..${path.sep}`) ||
      path.isAbsolute(relativePath)
    ) {
      outgoingResponse.writeHead(403);
      outgoingResponse.end();
      return;
    }

    let filePath = path.resolve(absoluteDistDirectory, relativePath || "index.html");
    let fileInfo;
    try {
      fileInfo = await fs.stat(filePath);
      if (fileInfo.isDirectory()) {
        filePath = path.join(filePath, "index.html");
        fileInfo = await fs.stat(filePath);
      }
    } catch {
      if (path.extname(relativePath)) {
        outgoingResponse.writeHead(404);
        outgoingResponse.end();
        return;
      }
      filePath = path.join(absoluteDistDirectory, "index.html");
      try {
        fileInfo = await fs.stat(filePath);
      } catch {
        outgoingResponse.writeHead(404);
        outgoingResponse.end();
        return;
      }
    }

    outgoingResponse.writeHead(200, {
      "Cache-Control": "no-store",
      "Content-Security-Policy":
        "default-src 'self'; connect-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; object-src 'none'; base-uri 'self'",
      "Content-Length": fileInfo.size,
      "Content-Type":
        contentTypes.get(path.extname(filePath).toLowerCase()) ??
        "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
    });
    if (incomingRequest.method === "HEAD") {
      outgoingResponse.end();
      return;
    }

    createReadStream(filePath).pipe(outgoingResponse);
  });

  server.setAppOrigin = (origin) => {
    appOrigin = origin;
  };

  return server;
}

function listen(server, options) {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(options, () => {
      server.removeListener("error", reject);
      resolve(server.address());
    });
  });
}

async function createWindow() {
  const window = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: "GestorGastos",
    icon: path.join(appDir, "build", "icon.ico"),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  if (app.isPackaged) {
    const distDirectory = path.join(app.getAppPath(), "dist");
    rendererServer = createRendererServer(distDirectory);
    const address = await listen(rendererServer, {
      host: "127.0.0.1",
      port: 0,
    });
    rendererServer.setAppOrigin(`http://127.0.0.1:${address.port}`);
    await window.loadURL(`http://127.0.0.1:${address.port}/`);
  } else {
    await window.loadURL("http://127.0.0.1:5173");
  }
}

function stopChildProcesses() {
  isQuitting = true;
  if (backendProcess && backendProcess.exitCode === null) {
    backendProcess.kill();
  }
  rendererServer?.close();
}

app.whenReady().then(async () => {
  try {
    const resourceDirectory = getResourceDirectory();
    const userDataDirectory = await prepareUserData(resourceDirectory);
    await startBackend(resourceDirectory, userDataDirectory);
    await createWindow();
  } catch (error) {
    dialog.showErrorBox(
      "No se pudo iniciar GestorGastos",
      error instanceof Error ? error.message : String(error),
    );
    app.quit();
  }
});

app.on("before-quit", stopChildProcesses);
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
