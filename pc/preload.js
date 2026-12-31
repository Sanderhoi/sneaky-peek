/* The only door between the app and the computer: play a video, full screen, update, close. */
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('PC', {
  av: (what, ...a) => ipcRenderer.invoke('av', what, ...a), on: f => ipcRenderer.on('av', (e, what, x) => f(what, x)),
  snd: process.argv.includes('--sneaky-snd') ? (what, id, pcm) => ipcRenderer.invoke('snd', what, id, pcm) : null,
  full: on => ipcRenderer.send('full', on), awake: on => ipcRenderer.send('awake', !!on), quit: () => ipcRenderer.send('quit'), closing: f => ipcRenderer.on('closing', () => f()), bye: () => ipcRenderer.send('bye'),
  update: what => ipcRenderer.send('update', what), onUpdate: f => ipcRenderer.on('update', (e, s) => f(s))
});
