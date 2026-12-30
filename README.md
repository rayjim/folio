# Folio

A personal note-taking app built to render AI-generated HTML and Markdown natively — without the limitations of OneNote or similar tools.

**Single file. No build step. No server required.**

Open `notes.html` directly in Chrome or Edge. All data is stored in your browser's `localStorage`. Optionally link a local folder for real-file persistence via the File System Access API.

---

## Features

| Feature | Details |
|---|---|
| **Notebooks** | Multiple notebooks, each with its own page tree |
| **Page tree** | Up to 4 levels deep (depth 0–3); drag to reorder and re-nest |
| **Indent / Unindent** | Drag pages to change nesting, or use right-click → Indent / Unindent |
| **HTML rendering** | Full `<!DOCTYPE html>` docs rendered in sandboxed iframes; HTML fragments rendered with DOMPurify |
| **Notes & highlights** | Select text to add a note or highlight; 📝 Notes lists them for this page or all pages, with search and jump. Page content is never changed |
| **Reading position** | Pages reopen where you stopped reading (remembered per device); **↑ Top** returns to the beginning |
| **External links** | Web links in notes open in the default browser (a new tab in browser mode), including same-page links, script buttons and links in embedded frames (desktop app); email and phone links open their default app; in-page anchors still scroll |
| **Version info** | Help → About Folio shows the installed version; the version is set in `package.json` and must match the release tag |
| **Markdown rendering** | GitHub-flavored Markdown via marked.js; syntax highlighting via highlight.js |
| **Auto-detect** | Content type (HTML vs Markdown) detected automatically on paste |
| **Inline search autocomplete** | As you type, the search bar completes the best matching title or word |
| **Search with highlights** | Matches highlighted in-page on navigation; auto-scrolls to first hit |
| **Full-text search** | DOMParser-based extraction searches inside full HTML documents too |
| **Rich toolbar** | Bold, italic, H1–H3, font color (preset palette + custom picker) |
| **Font size selector** | Small / Normal / Large / XL |
| **Light / dark theme** | Toggle with the 🌙 button; persists across sessions |
| **Folder sync** | Link a local folder via the File System Access API — writes `notebooks.json`, `pages.json`, `state.json` |
| **File attachments** | Attach any file via 📎 button, drag-and-drop, or Ctrl+V paste; images paste inline |
| **Page deep-links** | 🔗 button copies a direct URL to any page; URL hash updates on navigation |
| **Live sync** | Same-browser tabs sync instantly via `StorageEvent`; cross-browser sync via 3 s file polling on linked folder |
| **Trash** | Deleting a notebook or page moves it to 🗑 with a 10-second Undo; restore it any time. Permanent deletion is only possible from the Trash, and notebooks require typing their name |
| **Backup & import** | 💾 saves everything, including attachments, to one file; 📁 → Import Backup… merges it or replaces all notes, with a preview first |
| **Move pages** | Right-click → Move to…, or drag onto a notebook tab — sub-pages move along, within or across notebooks |
| **Many notebooks** | When tabs do not fit: ‹ › buttons, mouse wheel over the tabs, or the ▾ list of all notebooks |
| **Notebook reorder** | Right-click tab → Move Left / Move Right |
| **Export** | Per-page clean HTML download |
| **Print** | 🖨 Print button opens a clean popup (page content only, no app chrome) and triggers the browser print dialog — works for printers and Save as PDF |
| **Auto-save** | 1.2 s debounce on edits; every structural change saves immediately; 5-minute safety-net flush |
| **Math rendering** | KaTeX — inline (`$...$`) and display (`$$...$$`) math; also `\(...\)` and `\[...\]` LaTeX delimiters |
| **Electron desktop app** | Runs as a native installable app on Windows and macOS via Electron — no browser needed; native `fs` replaces the File System Access API; all dialogs use a custom in-app modal (works with Electron's `contextIsolation`); folder path persisted in `userData` for reliable auto-load on every launch |
| **Multi-window conflict detection** | When multiple Electron windows share the same data folder, conflicts are caught on save and on the 3-second poller — a dialog lets you choose "Load Latest" or "Keep Mine" |
| **CI builds** | GitHub Actions builds Windows installer (Inno Setup) and macOS `.zip` on every push to `master` or `feature/*`; download from the Actions → Artifacts tab |
| **Web Clip bookmarklet** | 📌 Clip button in toolbar gives a draggable bookmarklet — click it on any webpage to copy the full HTML to clipboard, then Ctrl+V in Folio to save the page |
| **Rendered view zoom** | Ctrl+scroll, `Ctrl +` / `Ctrl -`, or the toolbar `− 100% +` control zooms any rendered page, including full HTML documents; `Ctrl+0` resets to 100%; level is remembered per device |
| **Pin / auto-hide sidebar** | 📌, ☰ or `Ctrl+\` toggles between a pinned sidebar and one that slides out when you hover the left edge; remembered per device |

---

## Getting Started

### Option A — Direct file (simplest)

```
open notes.html
```

Data is stored in `localStorage`. Works offline with no setup.

### Option B — Local dev server (recommended for development)

```bash
python3 -m http.server 8080
# then open http://localhost:8080/notes.html
```

A local server is required for the File System Access API (folder sync) to work in Chrome; `file://` access works for everything else.

### Option C — Electron desktop app

Requires Node.js.

```bash
npm install
npm start          # dev mode (launches Electron)
npm run dist       # build installer (outputs to dist/)
```

On first launch the app asks you to pick your Folio data folder (the same folder used in browser mode — zero migration needed). The packaged installer on Windows and macOS does not need the `--no-sandbox` / `--disable-gpu` flags used in dev/container environments.

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl+N` | New page in current notebook |
| `Ctrl+Shift+N` | New sub-page under active page |
| `Ctrl+/` | Toggle rendered ↔ source view |
| `Ctrl+F` | Focus search bar |
| `Ctrl+\` | Pin / hide the sidebar |
| `Ctrl +` / `Ctrl -` / `Ctrl+0` | Zoom in / out / reset (rendered view) |
| `↑` / `↓` in search | Navigate results |
| `Enter` in search | Open selected result |
| `Tab` / `→` in search | Accept inline autocomplete completion |
| `Esc` | Close search / menus |

---

## File System Storage (Chrome / Edge only)

Click the 📁 button in the top-right to open the storage panel.

- **Change…** — pick a folder to sync notes data. The app writes three files:  
  `notebooks.json`, `pages.json`, `state.json`
- **Set Separate…** — optionally store attachments in a different folder
- **Save to Folder** — manually flush to the linked folder
- **Load from Folder** — reload from the folder (useful after editing files externally)
- **Back Up All** — saves notebooks, pages, attachments and the Trash to a single file (same as 💾 in the top bar)
- **Import Backup…** — *Merge* adds what is missing and keeps the newer version of each page; *Replace everything* restores the backup exactly, after backing up your current notes
- **Default Data Folder Path** — set the suggested path shown when first linking a folder

On startup the app automatically loads from the linked folder if one was previously chosen and permission is still granted.

> **Note**: The File System Access API requires Chrome or Edge on a server (`http://`) origin. Firefox does not support it.

---

## Live Sync

Folio keeps multiple open instances in sync automatically:

| Scenario | Mechanism |
|---|---|
| Multiple tabs / windows in the same browser | `localStorage StorageEvent` — updates within ~150 ms |
| Chrome + Edge open simultaneously on the same PC | File polling — checks the linked folder every 3 s for changes made by another browser |

Both browsers must link the **same folder** for cross-browser sync to work. A **"Synced ↓"** flash appears in the tab bar when an external change is loaded.

---

## File Attachments

Attach files to any page via:

- **📎 Attach** button in the toolbar — opens a file picker
- **Drag and drop** any file onto the editor area
- **Ctrl+V** paste — images embed inline in the content; other files appear in the attachment bar

Attached files are saved to the linked attachments/data folder. Without a linked folder, files under 2 MB are stored as base64 in `localStorage`.

---

## Page Deep-Links

Every page has a unique URL: `http://localhost:8080/notes.html#page=<pageId>`

- Click the **🔗** button next to the page title to copy the link
- Or right-click any page in the sidebar → **🔗 Copy Link**
- Paste the link into OneNote, a browser bookmark, or anywhere — clicking it opens Folio and jumps directly to that page

---

## Notebook Protection

Deleting never erases anything right away:

- **×** on a notebook tab, or right-click → **Move to Trash** on a notebook or page, moves it to the Trash. Pages keep their sub-pages and attachments. Click **Undo** within 10 seconds to put it straight back.
- Open **🗑** in the top bar to **Restore** an item at any time. Nothing is removed from the Trash automatically.
- The small 🗑 next to an item in the Trash deletes it permanently. Notebooks require typing the notebook name, and the dialog offers **Back up first**.

Notebooks archived in earlier versions appear in the Trash.

---

## Architecture

Everything lives in a single file: **`notes.html`**

| Section | Responsibility |
|---|---|
| `Utils` | Pure helpers: uuid, debounce, content-type detection, HTML escaping, date formatting |
| `Storage` | `localStorage` read/write |
| `FileStore` | File System Access API — directory handle persistence via IndexedDB |
| `AttachStore` | File attachment storage — folder write or localStorage base64 fallback |
| `FilePoller` | 3 s polling of linked folder to detect external changes (cross-browser sync) |
| `State` | In-memory app state; `flush()` writes to both localStorage and FileStore |
| `Notebooks` | CRUD + trash (`archived` flag) / restore / permanent-delete for notebook objects |
| `Pages` | CRUD + tree operations (move, indent, unindent, collapse, drag-and-drop) |
| `Editor` | Render, highlight, save, toolbar actions, view-mode toggle |
| `Search` | Text extraction (DOMParser), inline autocomplete, full-text search, in-page highlight on navigate |
| `Export` | Per-page clean HTML download |
| `Theme` / `FontSize` | UI preference application |
| `StorageUI` | Storage modal state |
| `ColorPicker` | Floating color palette |
| `AttachUI` | Attachment bar rendering, file embed/save logic |
| `UI` | Tab bar and sidebar rendering, drag-and-drop, Trash panel |
| `CtxMenu` | Right-click context menu (pages) |
| `NbCtxMenu` | Right-click context menu (notebook tabs) |
| `Actions` / `Toast` | Trash and move actions with Undo |
| `MoveDialog` | Destination picker for moving a page and its sub-pages |
| `PurgeDialog` | Permanent-delete confirmation (Trash only) |
| `Backup` | Single-file backup, import preview, merge / replace |

---

## Testing

Open `tests.html` in Chrome or Edge (via the dev server or directly):

```bash
python3 -m http.server 8080
# open http://localhost:8080/tests.html
```

The test suite covers:

- `Utils.isFullDoc` — HTML document detection
- `Utils.detectContentType` — HTML vs Markdown classification
- `Utils.escapeHtml` — XSS-safe escaping
- `Utils.formatDate` — relative date formatting
- `Utils.uuid` — ID uniqueness
- `Search.extractText` — HTML fragment, full-document, and Markdown text extraction
- `Search.getBestCompletion` — autocomplete priority and fallback logic

Tests are written in vanilla JS with no external test framework dependency.

---

## Data Model

### Notebook
```json
{
  "id": "nb_...",
  "name": "Work",
  "order": 0,
  "archived": false,
  "archivedAt": null,
  "createdAt": "ISO8601"
}
```

### Page
```json
{
  "id": "pg_...",
  "notebookId": "nb_...",
  "parentId": null,
  "title": "Meeting Notes",
  "content": "<h1>...</h1>",
  "contentType": "html",
  "order": 0,
  "collapsed": false,
  "attachments": [],
  "createdAt": "ISO8601",
  "modifiedAt": "ISO8601"
}
```

`parentId: null` = root page. Set to another page's `id` for a sub-page (max depth: 3, i.e. 4 levels).  
`notes` (optional): `[{ id, quote, pre, post, pos, text, createdAt, modifiedAt }]` — notes and highlights; `quote` is the marked text (empty for a whole-page note), `pre`/`post` the text around it.

`contentType`: `"html"` | `"markdown"` | `"text"` — auto-detected on paste, manually overridable via the badge in the toolbar.

### Attachment (inside `page.attachments[]`)
```json
{
  "id": "att_...",
  "name": "report.pdf",
  "size": 204800,
  "type": "application/pdf",
  "addedAt": "ISO8601"
}
```

### localStorage keys

| Key | Contents |
|---|---|
| `folio_v1_nb` | JSON array of Notebook objects |
| `folio_v1_pg` | JSON array of Page objects |
| `folio_v1_st` | JSON object — active selections, theme, font size |
| `folio_v1_att_<id>` | Base64 file content for attachments without a linked folder |
| `folio_v1_default_path` | Default data folder path shown in storage settings |

---

## Running at Windows Startup

### Option A — Direct file (localStorage only, no setup)

Best if you don't need folder sync.

1. Press `Win + R`, type `shell:startup`, press Enter
2. Right-drag `notes.html` into that folder → **Create shortcut here**

Folio will open in your browser on every login. All data persists in `localStorage`.

---

### Option B — Local server at startup (folder sync enabled)

Best if you want notes written to real files on disk.

> Requires Python (`python --version` to check it's installed).

Two separate locations are involved:

| What | Where |
|---|---|
| **App files** (`notes.html`, script) | Anywhere — e.g. `Documents\folio` |
| **Data files** (`notebooks.json`, `pages.json`) | Wherever you link inside the app — recommended: `Documents\folio-data` |

**Step 1** — Clone the repo to a Windows folder (not WSL)

```powershell
git clone https://github.com/rayjim/folio.git "$env:USERPROFILE\Documents\folio"
```

**Step 2** — Register in Task Scheduler

1. Open **Task Scheduler** → **Create Basic Task…**
2. **Name:** `Folio`
3. **Trigger:** At log on
4. **Action:** Start a program
   - Program: `powershell.exe`
   - Arguments: `-WindowStyle Hidden -ExecutionPolicy Bypass -File "%USERPROFILE%\Documents\folio\folio-start.ps1"`
5. Check **Run with highest privileges** → Finish

**Step 3** — Link your data folder (first launch only)

1. Click the 📁 button in the top-right
2. Click **Change…** and pick `Documents\folio-data` (create it first if needed)
3. Click **Save to Folder** once to write the initial files

From then on, Folio auto-saves your notes to that folder on every change.

---

## Dependencies (CDN)

| Library | Version | Purpose |
|---|---|---|
| [marked](https://marked.js.org) | 9.x | Markdown → HTML |
| [DOMPurify](https://github.com/cure53/DOMPurify) | 3.x | HTML sanitization (XSS prevention) |
| [highlight.js](https://highlightjs.org) | 11.x | Code syntax highlighting |
| [KaTeX](https://katex.org) | 0.16 | Math / equation rendering |
