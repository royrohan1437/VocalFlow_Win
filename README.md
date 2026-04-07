# VocalFlow Win

A Windows desktop clone of the macOS VocalFlow menu-bar dictation app.

The original app is a lightweight macOS utility for hold-to-record dictation with Deepgram transcription, optional Groq post-processing, and clipboard-based text insertion. This repository rebuilds that concept as an Electron app for Windows so it can be packaged and submitted separately.

## Current Slice

This first commit-sized slice contains the Windows app foundation:

- Electron app shell with a tray icon, settings window, and IPC boundary.
- Local settings persistence under Electron `userData`.
- API configuration defaults in [`src/config/api.config.js`](src/config/api.config.js).
- Deepgram and Groq settings form with post-processing options.
- Hotkey registration foundation using Electron `globalShortcut`.
- Submission zip script that excludes `node_modules`.
- Upstream behavior notes in [`docs/UPSTREAM_ANALYSIS.md`](docs/UPSTREAM_ANALYSIS.md).

Live transcription, model fetching, text injection, and live Deepgram/Groq balance calls will be added in later commit-sized slices.

## Requirements

- Windows 10 or later.
- Node.js 22 or later.
- npm 10 or later.
- Deepgram API key for transcription.
- Groq API key for optional post-processing and balance display when supported.

## API Config

The assignment asks for the Deepgram key to be hardcoded through a config file. The config location is:

```text
src/config/api.config.js
```

The current value is a safe placeholder:

```js
apiKey: "PASTE_DEEPGRAM_API_KEY_HERE"
```

Replace it locally only if you intentionally want to submit a hardcoded test key. Do not commit a real production secret to a public GitHub repo.

## Development

Install dependencies:

```bash
npm install
```

Run the app:

```bash
npm run dev
```

Validate JavaScript syntax:

```bash
npm run build
```

Package for Windows after dependencies are installed:

```bash
npm run package:win
```

Create a source zip for assignment upload without `node_modules`:

```bash
npm run package:zip
```

The zip is written to `release/VocalFlow_Win_Submission.zip`.

## GitHub Submission Flow

Build this project through small commits so the GitHub history looks genuine:

```bash
git status
git add .
git commit -m "feat: scaffold Windows VocalFlow app"
git push origin main
```

After this slice is committed and pushed, continue with the next feature slice.
