// main.js
const { app, BrowserWindow } = require("electron");
const path = require("path");
const { spawn } = require("child_process");
const fs = require("fs");

let mainWindow = null;
let nextServer = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  const isPackaged = app.isPackaged;

  // Fixed: look in root for packaged app
  const baseDir = isPackaged ? process.resourcesPath : __dirname;

  const serverFile = path.join(baseDir, "server.js");

  if (!fs.existsSync(serverFile)) {
    console.error("Next.js server.js not found at:", serverFile);
    console.error("resourcesPath:", process.resourcesPath);
    console.error("__dirname:", __dirname);
    mainWindow.loadURL("data:text/plain,Error: server.js not found. Check main.js path.");
    mainWindow.show();
    return;
  }

  nextServer = spawn("node", [serverFile], {
    cwd: baseDir,
    env: { ...process.env, PORT: "3000", NODE_ENV: "production" },
    stdio: "inherit",
  });

  nextServer.on("error", (err) => console.error("Server error:", err));
  nextServer.on("exit", (code) => console.log(`Server exited: ${code}`));

  const url = "http://localhost:3000";

  mainWindow.once("ready-to-show", () => mainWindow.show());

  mainWindow.loadURL(url).catch(() => setTimeout(() => mainWindow.loadURL(url), 2000));

  mainWindow.webContents.on("did-fail-load", () => setTimeout(() => mainWindow.loadURL(url), 1000));

  mainWindow.on("closed", () => (mainWindow = null));
}

app.whenReady().then(createWindow);

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

app.on("window-all-closed", () => {
  if (nextServer) nextServer.kill();
  if (process.platform !== "darwin") app.quit();
});

app.on("before-quit", () => {
  if (nextServer) nextServer.kill();
});