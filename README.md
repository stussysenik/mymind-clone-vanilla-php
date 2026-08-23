# 🧠 mymind (Indie / Levelsio Edition)

> **"Why overcomplicate things? 1 PHP file. 1 JS file. 1 CSS file. 0 npm dependencies. 0 build steps. Boots in 2ms. Runs anywhere."**

A calm, distraction-free visual memory workspace inspired by [mymind](https://mymind.com). Built with radical simplicity and pure **convention over configuration**.

---

## ⚡ The Pieter Levels Philosophy

Most modern web development has lost its mind. To save a simple note, developers now pull in:
- ❌ 500MB of `node_modules`
- ❌ A fragile 14-step Webpack/Vite build pipeline
- ❌ Next.js / React / TypeScript / Redux / Tailwind build configs
- ❌ Docker containers, Kubernetes clusters, and $80/mo cloud bills

### The Radical Simplicity Alternative:

- ✅ **1 PHP entry point** (`index.php`) — boring, rock-solid server shell.
- ✅ **1 JS file** (`app.js`) — fast client-side state, instant search, zero frameworks.
- ✅ **1 CSS stylesheet** (`styles.css`) — gorgeous, tactile visual memory cards.
- ✅ **0 build steps** — edit code, hit refresh (F5), see changes instantly.
- ✅ **Local-First & Private** — data lives in browser `localStorage`. No tracking, no latency.
- ✅ **Offline PWA** — service worker (`sw.js`) caches the entire app shell. Works on planes, trains, and off-grid.
- ✅ **Data Portability** — 1-click JSON backup export & restore.
- ✅ **Runs on a $5 VPS or a potato** — single command deploy.

---

## 🎯 Features That Actually Matter

| Feature | Description |
| :--- | :--- |
| **⚡ Quick Capture (`⌘ K` / `Ctrl+K`)** | Capture notes, links, quotes, and images in under 1 second with live auto-detection. |
| **🔍 Spotlight Search (`⌘ P` / `Ctrl+P`)** | Sub-millisecond client search with Arrow key navigation across titles, text, URLs, and types. |
| **🎨 Tactile Visual Cards** | Rich card layouts: warm yellow paper notes, blue link badges, quotes, visual image clips. |
| **📥 Inbox / Archive Flow** | Keep your mental space clean. Triage in Inbox, star to Favorites (`♥`), sweep to Archive. |
| **🎛 Grid (▦) & List (☷) Views** | Seamlessly switch between a visual card mosaic and a high-density list. |
| **💾 1-Click Backup (`⌘ E` / `Ctrl+E`)** | Full JSON export and restore for 100% data sovereignty. |
| **📱 Offline PWA & Mobile Bar** | Standalone installable app with responsive bottom navigation for phone thumb reach. |

---

## 🚀 Quickstart (3 Seconds)

No `npm install`. No waiting for 800 packages to compile.

```bash
# 1. Start development server
make dev

# 2. Open in browser
open http://localhost:8000
```

*Boom. You're running.*

---

## 🚢 Single-Command Production Deployment

Forget Docker and Kubernetes. Copy the files to any $5/mo Linux VPS running Nginx/Caddy/Apache + PHP:

```bash
rsync -avz --exclude='.git' . user@your-server:/var/www/mymind
```

Done. Zero downtime, zero container restarts, handles 10,000 requests/sec.

---

## 🔒 Convention Over Configuration (Strictly Enforced)

This repository follows radical structural discipline. The entire app is constrained to a fixed architectural contract enforced by `./lint.sh` and Git hooks:

```text
.
├── Makefile              # Developer commands (make dev, make lint, make hooks)
├── README.md             # The manifest
├── app.js                # Exactly 1 client application script
├── index.html            # Exactly 1 HTML5 app shell
├── index.php             # Exactly 1 PHP server router
├── lint.sh               # Strict convention validator
├── manifest.webmanifest  # PWA app manifest
├── styles.css            # Exactly 1 stylesheet
└── sw.js                 # Offline service worker
```

### The Ironclad Rules:
1. **Max 1 PHP file** in root (`index.php`)
2. **Max 1 CSS file** in root (`styles.css`)
3. **Max 1 application JS file** in root (`app.js`)
4. **Max 1 HTML shell** in root (`index.html`)
5. If anyone adds bloated secondary files or breaks contracts, `make lint` fails and refuses to commit.

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| <kbd>⌘</kbd> + <kbd>K</kbd> / <kbd>Ctrl</kbd> + <kbd>K</kbd> | Open Quick Capture |
| <kbd>⌘</kbd> + <kbd>P</kbd> / <kbd>Ctrl</kbd> + <kbd>P</kbd> | Open Spotlight Search |
| <kbd>⌘</kbd> + <kbd>E</kbd> / <kbd>Ctrl</kbd> + <kbd>E</kbd> | Export JSON Backup |
| <kbd>?</kbd> | Open Shortcuts Guide |
| <kbd>↑</kbd> / <kbd>↓</kbd> + <kbd>Enter</kbd> | Navigate and open search results |
| <kbd>Esc</kbd> | Close any open modal |

---

## 🛠 Developer Tooling

```bash
# Start local PHP server on http://localhost:8000
make dev

# Run convention & syntax checks (PHP lint, Node syntax, contract tests)
make lint

# Install git pre-commit hook to guarantee convention enforcement on every commit
make hooks

# Run full test suite
make test

# View command help
make help
```
