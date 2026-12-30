const { app, BrowserWindow, Menu, ipcMain, dialog, shell, clipboard } = require('electron');
const path = require('path');
const fs = require('fs').promises;

let mainWindow;

// Persistent config stored in userData (survives localStorage clears and reinstalls)
const configPath = () => path.join(app.getPath('userData'), 'folio-paths.json');

async function readPaths() {
  try { return JSON.parse(await fs.readFile(configPath(), 'utf8')); } catch { return {}; }
}
async function writePaths(data) {
  try { await fs.writeFile(configPath(), JSON.stringify(data, null, 2), 'utf8'); } catch {}
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 640,
    minHeight: 480,
    title: 'Folio',
    show: false,           // hide until ready-to-show to prevent white/black flash
    backgroundColor: '#1a1a1a', // match dark-theme bg so flash is invisible
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
  });
  handleLinks(mainWindow.webContents);
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.loadFile('notes.html');
}

// Links in notes open in the default browser (or mail/phone app); Folio itself never leaves notes.html.
function openExternal(url) {
  let scheme;
  try { scheme = new URL(url).protocol; } catch { return; }
  if (!['http:', 'https:', 'mailto:', 'tel:'].includes(scheme)) return;
  return shell.openExternal(url).catch(e => console.error('open-external:', e.message));
}

function handleLinks(contents) {
  // Follow links only once the user has clicked or typed in the rendered page, so a page cannot
  // open the browser by itself. Asked of the page's frame: 'input-event' does not report clicks
  // inside the sandboxed iframe on newer Electron versions.
  const clicked = frame => frame.executeJavaScript('navigator.userActivation.hasBeenActive').catch(() => false);
  const follow = async url => {
    const page = contents.mainFrame.frames[0];
    if (page && !await clicked(page)) return;
    openExternal(url);
  };

  // Embedded content (a video, an inline frame) loads and moves around its own site freely, but a
  // link the user clicks to another site opens in the browser: many sites refuse to be embedded.
  let resuming = null;
  const embedded = e => {
    const { frame, initiator, url } = e;
    if (url === resuming) { resuming = null; return; }
    // Only navigations the frame starts itself, not ones set by the page around it. Read the current
    // address from the initiator: `frame` may already be the empty frame prepared for the new site.
    if (!initiator || initiator.frameTreeNodeId !== frame.frameTreeNodeId || !/^(https?|mailto|tel):/.test(url)) return;
    const origin = u => { try { return new URL(u).origin; } catch { return null; } };
    if (origin(initiator.url) === origin(url)) return;
    e.preventDefault();
    clicked(initiator).then(yes => {
      if (yes) return openExternal(url);
      resuming = url; // a redirect without a click: let it continue
      return initiator.executeJavaScript(`location.href=${JSON.stringify(url)}`);
    }).catch(() => {});
  };

  contents.setWindowOpenHandler(({ url }) => { follow(url); return { action: 'deny' }; });
  contents.on('will-frame-navigate', e => {
    const bare = u => u.split('#')[0];
    if (e.isMainFrame) {
      if (bare(e.url) === bare(contents.getURL())) return; // reload
    } else {
      if (e.url.startsWith('about:')) return;              // the page itself being rendered
      if (e.frame?.parent?.parent) return embedded(e);
    }
    e.preventDefault();
    follow(e.url);
  });
}

// package.json holds the only copy of the version: 2026.12.27-b is shown as v2026.12.27b
const VERSION = 'v' + app.getVersion().replace('-', '');
const REPO = 'https://github.com/rayjim/folio';

function buildMenu() {
  const about = () => dialog.showMessageBox(mainWindow, {
    type: 'info', title: 'About Folio', message: `Folio ${VERSION}`,
    detail: `Electron ${process.versions.electron}`, buttons: ['OK'],
  });
  // Same as Electron's default menu, except for Help
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(process.platform === 'darwin' ? [{ role: 'appMenu' }] : []),
    { role: 'fileMenu' }, { role: 'editMenu' }, { role: 'viewMenu' }, { role: 'windowMenu' },
    { role: 'help', submenu: [
      { label: `About Folio (${VERSION})`, click: about },
      { type: 'separator' },
      { label: "What's New", click: () => openExternal(`${REPO}/blob/master/CHANGELOG.md`) },
      { label: 'Download Latest Version', click: () => openExternal(`${REPO}/releases/latest`) },
    ] },
  ]));
}

app.whenReady().then(() => {
  buildMenu();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('open-external', async (_, url) => { await openExternal(url); });

ipcMain.handle('copy-html', async (_, html) => {
  // Write HTML (for rich-text paste in email clients) + plain text fallback
  const plain = html.replace(/<[^>]+>/g, ' ').replace(/\s{2,}/g, ' ').trim();
  clipboard.write({ html, text: plain });
});

ipcMain.handle('save-pdf', async (_, htmlContent, defaultName) => {
  const tmpPath = path.join(app.getPath('temp'), 'folio-pdf-tmp.html');
  const pdfWin = new BrowserWindow({ show: false, webPreferences: { nodeIntegration: false, contextIsolation: true } });
  try {
    await fs.writeFile(tmpPath, htmlContent, 'utf8');
    await pdfWin.loadFile(tmpPath);
    const pdfData = await pdfWin.webContents.printToPDF({ printBackground: true, pageSize: 'A4' });
    pdfWin.close();
    await fs.unlink(tmpPath).catch(() => {});
    const { canceled, filePath } = await dialog.showSaveDialog(BrowserWindow.getFocusedWindow() || mainWindow, {
      defaultPath: (defaultName || 'export') + '.pdf',
      filters: [{ name: 'PDF', extensions: ['pdf'] }],
    });
    if (!canceled && filePath) { await fs.writeFile(filePath, pdfData); return true; }
    return false;
  } catch (e) {
    pdfWin.close();
    await fs.unlink(tmpPath).catch(() => {});
    console.error('save-pdf:', e);
    return false;
  }
});

// Save a backup where the user chooses. Written to a temp file first so a failed
// write can never damage an existing backup.
ipcMain.handle('save-file', async (_, name, data) => {
  const { canceled, filePath } = await dialog.showSaveDialog(BrowserWindow.getFocusedWindow() || mainWindow, {
    defaultPath: path.join(app.getPath('documents'), path.basename(name)),
    filters: [{ name: 'Folio backup', extensions: ['json'] }],
  });
  if (canceled || !filePath) return { path: null };
  const tmp = filePath + '.tmp';
  try {
    await fs.writeFile(tmp, Buffer.from(data));
    await fs.rename(tmp, filePath);
    return { path: filePath };
  } catch (e) {
    await fs.unlink(tmp).catch(() => {});
    return { error: e.message };
  }
});

ipcMain.handle('get-saved-paths', async () => readPaths());

ipcMain.handle('save-paths', async (_, data) => { await writePaths(data); });

ipcMain.handle('pick-folder', async () => {
  const result = await dialog.showOpenDialog(BrowserWindow.getFocusedWindow() || mainWindow, {
    properties: ['openDirectory', 'createDirectory'],
    title: 'Select Folio Data Folder',
  });
  if (result.canceled || !result.filePaths.length) return null;
  return result.filePaths[0];
});

ipcMain.handle('read-json', async (_, folderPath, filename) => {
  try {
    const content = await fs.readFile(path.join(folderPath, filename), 'utf8');
    return JSON.parse(content);
  } catch { return null; }
});

ipcMain.handle('write-json', async (_, folderPath, filename, data) => {
  try {
    await fs.writeFile(path.join(folderPath, filename), JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (e) { console.error('write-json:', e); return false; }
});

ipcMain.handle('get-file-mtime', async (_, folderPath, filename) => {
  try {
    const stat = await fs.stat(path.join(folderPath, filename));
    return stat.mtimeMs;
  } catch { return 0; }
});

ipcMain.handle('read-attachment', async (_, folderPath, filename) => {
  try {
    const buf = await fs.readFile(path.join(folderPath, filename));
    return buf.toString('base64');
  } catch { return null; }
});

ipcMain.handle('write-attachment', async (_, folderPath, filename, base64) => {
  try {
    await fs.writeFile(path.join(folderPath, filename), Buffer.from(base64, 'base64'));
    return true;
  } catch { return false; }
});

ipcMain.handle('remove-attachment', async (_, folderPath, filename) => {
  try { await fs.unlink(path.join(folderPath, filename)); return true; }
  catch { return false; }
});
