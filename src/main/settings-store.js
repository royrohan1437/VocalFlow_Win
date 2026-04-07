"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { app, safeStorage } = require("electron");
const { API_CONFIG } = require("../config/api.config");

const SETTINGS_FILE_NAME = "settings.v1.json";

const DEFAULT_SETTINGS = Object.freeze({
  deepgram: Object.freeze({
    apiKey: API_CONFIG.deepgram.apiKey,
    model: API_CONFIG.deepgram.model,
    language: API_CONFIG.deepgram.language
  }),
  groq: Object.freeze({
    apiKey: API_CONFIG.groq.apiKey,
    model: API_CONFIG.groq.model
  }),
  processing: Object.freeze({
    spellingCorrection: false,
    grammarCorrection: false,
    codeMixEnabled: false,
    codeMixLanguage: "",
    targetLanguageEnabled: false,
    targetLanguage: "English"
  }),
  hotkey: "CommandOrControl+Alt+Space"
});

function getSettingsPath() {
  return path.join(app.getPath("userData"), SETTINGS_FILE_NAME);
}

function getDefaultSettings() {
  return structuredClone(DEFAULT_SETTINGS);
}

function getSettings() {
  const settingsPath = getSettingsPath();

  if (!fs.existsSync(settingsPath)) {
    return getDefaultSettings();
  }

  try {
    const raw = JSON.parse(fs.readFileSync(settingsPath, "utf8"));
    return mergeSettings(getDefaultSettings(), deserializeStoredSettings(raw));
  } catch (error) {
    console.warn("Failed to read settings. Falling back to defaults.", error);
    return getDefaultSettings();
  }
}

function saveSettings(nextSettings) {
  const merged = mergeSettings(getSettings(), nextSettings);
  const settingsPath = getSettingsPath();

  fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
  fs.writeFileSync(
    settingsPath,
    `${JSON.stringify(serializeStoredSettings(merged), null, 2)}\n`,
    "utf8"
  );

  return merged;
}

function mergeSettings(base, incoming = {}) {
  return {
    deepgram: {
      ...base.deepgram,
      ...pickObject(incoming.deepgram)
    },
    groq: {
      ...base.groq,
      ...pickObject(incoming.groq)
    },
    processing: {
      ...base.processing,
      ...pickObject(incoming.processing)
    },
    hotkey: typeof incoming.hotkey === "string" && incoming.hotkey.trim()
      ? incoming.hotkey.trim()
      : base.hotkey
  };
}

function serializeStoredSettings(settings) {
  return {
    ...settings,
    deepgram: {
      ...settings.deepgram,
      apiKey: encodeSecret(settings.deepgram.apiKey)
    },
    groq: {
      ...settings.groq,
      apiKey: encodeSecret(settings.groq.apiKey)
    }
  };
}

function deserializeStoredSettings(raw) {
  return {
    ...raw,
    deepgram: {
      ...pickObject(raw.deepgram),
      apiKey: decodeSecret(raw.deepgram?.apiKey)
    },
    groq: {
      ...pickObject(raw.groq),
      apiKey: decodeSecret(raw.groq?.apiKey)
    }
  };
}

function encodeSecret(value) {
  const secret = typeof value === "string" ? value : "";

  if (!secret) {
    return { encoding: "plain", value: "" };
  }

  if (safeStorage.isEncryptionAvailable()) {
    return {
      encoding: "electron-safe-storage",
      value: safeStorage.encryptString(secret).toString("base64")
    };
  }

  return { encoding: "plain", value: secret };
}

function decodeSecret(secret) {
  if (typeof secret === "string") {
    return secret;
  }

  if (!secret || typeof secret.value !== "string") {
    return "";
  }

  if (secret.encoding !== "electron-safe-storage") {
    return secret.value;
  }

  try {
    return safeStorage.decryptString(Buffer.from(secret.value, "base64"));
  } catch (error) {
    console.warn("Failed to decrypt a stored API key.", error);
    return "";
  }
}

function pickObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

module.exports = {
  DEFAULT_SETTINGS,
  getSettings,
  saveSettings
};

