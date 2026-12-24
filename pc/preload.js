/* The only door between the app and the computer: play a video, full screen, close. */
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('PC', {
  av: (what, ...a) => ipcRenderer.invoke('av', what, ...a), on: f => ipcRenderer.on('av', (e, what, x) => f(what, x)),
  full: on => ipcRenderer.send('full', on), awake: on => ipcRenderer.send('awake', !!on), quit: () => ipcRenderer.send('quit'), closing: f => ipcRenderer.on('closing', () => f()), bye: () => ipcRenderer.send('bye')
});
