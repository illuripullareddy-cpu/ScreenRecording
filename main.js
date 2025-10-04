const { app, BrowserWindow, ipcMain, desktopCapturer, dialog } = require('electron');
const fs = require('fs');
const path = require('path');
const screenshot = require('screenshot-desktop');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  mainWindow.loadFile('index.html');
}

app.whenReady().then(createWindow);

// --- Screen Recording Source ---
ipcMain.handle('get-sources', async () => {
  const sources = await desktopCapturer.getSources({ types: ['window', 'screen'] });
  return sources;
});

// --- Save recording file ---
ipcMain.handle('save-recording', async (event, buffer) => {
  const filePath = dialog.showSaveDialogSync(mainWindow, {
    defaultPath: path.join(app.getPath('desktop'), 'recording.webm'),
  });

  if (filePath) {
    fs.writeFileSync(filePath, buffer);
    return filePath;
  }
  return null;
});

// --- Screenshot ---
ipcMain.handle('take-screenshot', async () => {
  try {
    const img = await screenshot({ format: 'png' });
    const filePath = dialog.showSaveDialogSync(mainWindow, {
      defaultPath: path.join(app.getPath('desktop'), `screenshot-${Date.now()}.png`),
    });
    if (filePath) fs.writeFileSync(filePath, img);
    return filePath;
  } catch (err) {
    console.error(err);
    return null;
  }
});
