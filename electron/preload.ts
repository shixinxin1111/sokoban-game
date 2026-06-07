import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("sokobanApp", {
  quit() {
    ipcRenderer.send("app:quit");
  },
});
