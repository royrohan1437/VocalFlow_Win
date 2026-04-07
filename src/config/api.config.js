"use strict";

/**
 * Assignment-level API defaults.
 *
 * Keep real production secrets out of public GitHub commits. This file exists
 * because the assignment explicitly asks for a config-based Deepgram key.
 */
const API_CONFIG = Object.freeze({
  deepgram: Object.freeze({
    apiKey: "PASTE_DEEPGRAM_API_KEY_HERE",
    model: "nova-3-general",
    language: "en-US"
  }),
  groq: Object.freeze({
    apiKey: "",
    model: ""
  })
});

module.exports = { API_CONFIG };

