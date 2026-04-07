"use strict";

const fields = {
  deepgramApiKey: document.querySelector("#deepgramApiKey"),
  deepgramModel: document.querySelector("#deepgramModel"),
  deepgramLanguage: document.querySelector("#deepgramLanguage"),
  groqApiKey: document.querySelector("#groqApiKey"),
  groqModel: document.querySelector("#groqModel"),
  hotkey: document.querySelector("#hotkey"),
  spellingCorrection: document.querySelector("#spellingCorrection"),
  grammarCorrection: document.querySelector("#grammarCorrection"),
  codeMixEnabled: document.querySelector("#codeMixEnabled"),
  codeMixLanguage: document.querySelector("#codeMixLanguage"),
  targetLanguageEnabled: document.querySelector("#targetLanguageEnabled"),
  targetLanguage: document.querySelector("#targetLanguage")
};

const settingsForm = document.querySelector("#settingsForm");
const runtimeStatus = document.querySelector("#runtimeStatus");
const statusDot = document.querySelector("#statusDot");
const toggleRecordingButton = document.querySelector("#toggleRecordingButton");
const deepgramSignupButton = document.querySelector("#deepgramSignupButton");
const groqConsoleButton = document.querySelector("#groqConsoleButton");
const toast = document.querySelector("#toast");

let currentSettings;

async function bootstrap() {
  currentSettings = await window.vocalflow.getSettings();
  renderSettings(currentSettings);
  renderRuntimeState(await window.vocalflow.getAppState());
  window.vocalflow.onStateChange(renderRuntimeState);
}

function renderSettings(settings) {
  fields.deepgramApiKey.value = settings.deepgram.apiKey ?? "";
  fields.deepgramModel.value = settings.deepgram.model ?? "";
  fields.deepgramLanguage.value = settings.deepgram.language ?? "";
  fields.groqApiKey.value = settings.groq.apiKey ?? "";
  fields.groqModel.value = settings.groq.model ?? "";
  fields.hotkey.value = settings.hotkey ?? "";
  fields.spellingCorrection.checked = Boolean(settings.processing.spellingCorrection);
  fields.grammarCorrection.checked = Boolean(settings.processing.grammarCorrection);
  fields.codeMixEnabled.checked = Boolean(settings.processing.codeMixEnabled);
  fields.codeMixLanguage.value = settings.processing.codeMixLanguage ?? "";
  fields.targetLanguageEnabled.checked = Boolean(settings.processing.targetLanguageEnabled);
  fields.targetLanguage.value = settings.processing.targetLanguage ?? "English";
}

function collectSettings() {
  return {
    deepgram: {
      apiKey: fields.deepgramApiKey.value.trim(),
      model: fields.deepgramModel.value.trim(),
      language: fields.deepgramLanguage.value.trim()
    },
    groq: {
      apiKey: fields.groqApiKey.value.trim(),
      model: fields.groqModel.value.trim()
    },
    hotkey: fields.hotkey.value.trim(),
    processing: {
      spellingCorrection: fields.spellingCorrection.checked,
      grammarCorrection: fields.grammarCorrection.checked,
      codeMixEnabled: fields.codeMixEnabled.checked,
      codeMixLanguage: fields.codeMixLanguage.value,
      targetLanguageEnabled: fields.targetLanguageEnabled.checked,
      targetLanguage: fields.targetLanguage.value
    }
  };
}

function renderRuntimeState(state) {
  const status = state.status ?? "idle";
  runtimeStatus.textContent = status;
  statusDot.dataset.status = status;
  toggleRecordingButton.textContent = status === "recording"
    ? "Stop foundation state"
    : "Start foundation state";

  if (!state.hotkeyRegistered) {
    showToast("Hotkey is not registered. Try a different accelerator string.");
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");

  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => {
    toast.classList.remove("visible");
  }, 3000);
}

settingsForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  currentSettings = await window.vocalflow.saveSettings(collectSettings());
  renderSettings(currentSettings);
  showToast("Settings saved.");
});

toggleRecordingButton.addEventListener("click", async () => {
  renderRuntimeState(await window.vocalflow.toggleRecording());
});

deepgramSignupButton.addEventListener("click", () => {
  window.vocalflow.openExternal("https://console.deepgram.com/signup");
});

groqConsoleButton.addEventListener("click", () => {
  window.vocalflow.openExternal("https://console.groq.com/");
});

bootstrap().catch((error) => {
  console.error(error);
  showToast("VocalFlow failed to initialize.");
});

