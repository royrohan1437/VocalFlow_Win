# Upstream Analysis

Reference repository: `https://github.com/Vocallabsai/vocalflow`

Analyzed on 2026-04-07 from a temporary read-only clone.

## What The Original App Does

- macOS menu-bar app built in Swift and SwiftUI.
- Runs as an accessory app without a Dock icon.
- Lets the user hold a configured modifier key to record speech.
- Streams 16 kHz mono PCM audio to Deepgram over `wss://api.deepgram.com/v1/listen`.
- Fetches Deepgram streaming models from `https://api.deepgram.com/v1/models`.
- Optionally sends the final transcript to Groq chat completions for spelling, grammar, code-mix transliteration, or translation.
- Injects text by writing to the clipboard, simulating paste, then restoring the previous clipboard.
- Provides settings for API keys, model/language choices, post-processing options, permissions, and hotkey choice.

## Windows Clone Mapping

- macOS status bar becomes an Electron tray app.
- SwiftUI settings become an Electron renderer settings window.
- Keychain/UserDefaults become Electron `safeStorage` plus a JSON settings file in `userData`.
- macOS global modifier monitoring becomes an Electron hotkey foundation first, then a Windows hold-to-record implementation in a later slice.
- AppKit clipboard/paste injection becomes an Electron/Windows clipboard and paste automation service in a later slice.
- Deepgram and Groq API services will be implemented as Node-side services behind IPC.

## Extra Assignment Feature

The assignment asks to show Deepgram balance and Groq balance. This needs provider-specific API verification before implementation:

- Deepgram balance can likely be derived through authenticated account/project billing APIs.
- Groq balance support must be verified against official Groq API documentation because OpenAI-compatible model/chat endpoints do not automatically imply a billing balance endpoint.

