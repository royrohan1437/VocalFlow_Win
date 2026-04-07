"use strict";

const { nativeImage } = require("electron");

const MIC_ICON_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="18" fill="#101828"/>
  <path d="M32 38c5 0 9-4 9-9V18c0-5-4-9-9-9s-9 4-9 9v11c0 5 4 9 9 9z" fill="#7c3aed"/>
  <path d="M17 29a3 3 0 0 1 6 0c0 5 4 9 9 9s9-4 9-9a3 3 0 0 1 6 0c0 7-5 13-12 15v5h5a3 3 0 1 1 0 6H24a3 3 0 1 1 0-6h5v-5c-7-1-12-8-12-15z" fill="#ffffff"/>
</svg>`;

function getTrayIcon() {
  const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(MIC_ICON_SVG)}`;
  const image = nativeImage.createFromDataURL(dataUrl);
  return image.resize({ width: 16, height: 16 });
}

module.exports = { getTrayIcon };

