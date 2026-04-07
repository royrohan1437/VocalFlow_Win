"use strict";

const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("vocalflow", {
  getSettings: () => ipcRenderer.invoke("settings:get"),
  saveSettings: (settings) => ipcRenderer.invoke("settings:save", settings),
  getAppState: () => ipcRenderer.invoke("app:get-state"),
  toggleRecording: () => ipcRenderer.invoke("app:toggle-recording"),
  openExternal: (url) => ipcRenderer.invoke("app:open-external", url),
  onStateChange: (callback) => {
    const handler = (_event, state) => callback(state);
    ipcRenderer.on("app:state-changed", handler);
    return () => ipcRenderer.removeListener("app:state-changed", handler);
  }
});

