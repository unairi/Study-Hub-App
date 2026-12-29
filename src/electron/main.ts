import { app, BrowserWindow } from 'electron';
function createWindow () {
  const win = new BrowserWindow({ width: 1200, height: 800, webPreferences: { nodeIntegration: false, contextIsolation: true } });
  win.loadFile('dist/index.html');
}
app.whenReady().then(createWindow);