"use strict";

const path = require("node:path");
const {
  app,
  BrowserWindow,
  Menu,
  Tray,
  globalShortcut,
  ipcMain,
  shell
} = require("electron");
const { getSettings, saveSettings } = require("./settings-store");
const { getTrayIcon } = require("./tray-icon");

let mainWindow;
let tray;

const runtimeState = {
  status: "idle",
  lastTranscript: "",
  hotkeyRegistered: false
};

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1120,
    height: 760,
    minWidth: 920,
    minHeight: 640,
    title: "VocalFlow Win",
    show: false,
    backgroundColor: "#0f172a",
    webPreferences: {
      preload: path.join(__dirname, "../preload/preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));

  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
  });

  mainWindow.on("close", (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

function createTray() {
  tray = new Tray(getTrayIcon());
  tray.setToolTip("VocalFlow Win");
  tray.on("double-click", showMainWindow);
  updateTrayMenu();
}

function updateTrayMenu() {
  if (!tray) {
    return;
  }

  const statusLabel = runtimeState.status === "recording"
    ? "Stop Recording"
    : "Start Recording";

  tray.setContextMenu(Menu.buildFromTemplate([
    {
      label: "Open VocalFlow",
      click: showMainWindow
    },
    {
      label: statusLabel,
      click: toggleRecordingFoundation
    },
    { type: "separator" },
    {
      label: "Quit",
      click: () => {
        app.isQuitting = true;
        app.quit();
      }
    }
  ]));
}

function showMainWindow() {
  if (!mainWindow) {
    createWindow();
  }

  mainWindow.show();
  mainWindow.focus();
}

function registerHotkey() {
  globalShortcut.unregisterAll();

  const { hotkey } = getSettings();
  runtimeState.hotkeyRegistered = globalShortcut.register(hotkey, toggleRecordingFoundation);
  broadcastState();
}

function toggleRecordingFoundation() {
  setRuntimeState({
    status: runtimeState.status === "recording" ? "idle" : "recording"
  });
}

function setRuntimeState(nextState) {
  Object.assign(runtimeState, nextState);
  updateTrayMenu();
  broadcastState();
}

function broadcastState() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send("app:state-changed", runtimeState);
  }
}

function registerIpcHandlers() {
  ipcMain.handle("settings:get", () => getSettings());

  ipcMain.handle("settings:save", (_event, nextSettings) => {
    const saved = saveSettings(nextSettings);
    registerHotkey();
    return saved;
  });

  ipcMain.handle("app:get-state", () => runtimeState);

  ipcMain.handle("app:toggle-recording", () => {
    toggleRecordingFoundation();
    return runtimeState;
  });

  ipcMain.handle("app:open-external", async (_event, url) => {
    if (!isSafeExternalUrl(url)) {
      throw new Error("Blocked external URL.");
    }

    await shell.openExternal(url);
    return true;
  });
}

function isSafeExternalUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && [
      "console.deepgram.com",
      "console.groq.com",
      "deepgram.com",
      "groq.com"
    ].includes(parsed.hostname);
  } catch {
    return false;
  }
}

app.whenReady().then(() => {
  registerIpcHandlers();
  createWindow();
  createTray();
  registerHotkey();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    } else {
      showMainWindow();
    }
  });
});

app.on("before-quit", () => {
  app.isQuitting = true;
});

app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});

