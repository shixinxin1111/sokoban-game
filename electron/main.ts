import { app, BrowserWindow } from "electron";
import { fileURLToPath } from "node:url";
import path from "node:path";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const rendererUrl = process.env.VITE_DEV_SERVER_URL ?? "http://127.0.0.1:5173";
const rendererPath = path.join(currentDir, "../renderer/index.html");

const normalWindowSize = {
  width: 1000,
  height: 720,
  minWidth: 850,
  minHeight: 520,
};

const visibleWindowBackground = "#f4f1ea";

let mainWindow: BrowserWindow | null = null;

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: normalWindowSize.width,
    height: normalWindowSize.height,
    minWidth: normalWindowSize.minWidth,
    minHeight: normalWindowSize.minHeight,
    title: "Sokoban Game",
    transparent: false,
    backgroundColor: visibleWindowBackground,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  if (app.isPackaged) {
    void mainWindow.loadFile(rendererPath);
    return;
  }

  void mainWindow.loadURL(rendererUrl);
}

app.whenReady().then(() => {
  createMainWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
      return;
    }

    mainWindow?.show();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
