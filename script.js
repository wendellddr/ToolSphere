import * as ort from "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.21.0/dist/ort.bundle.min.mjs";
import removeBackground from "https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/dist/index.mjs";

// The library expects a global ort instance when running in the browser without a bundler.
window.ort = window.ort || ort;

const dropzone = document.getElementById("dropzone");
const fileInput = document.getElementById("file-input");
const selectButton = document.getElementById("select-button");
const resultSection = document.getElementById("result");
const actions = document.getElementById("actions");
const originalPreview = document.getElementById("original-preview");
const outputPreview = document.getElementById("output-preview");
const loader = document.getElementById("loader");
const downloadButton = document.getElementById("download-button");
const clearButton = document.getElementById("clear-button");
const outputStatus = document.getElementById("output-status");
const originalSizeLabel = document.getElementById("original-size-label");

const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/heic", "image/heif"];
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB

let originalObjectUrl = null;
let processedObjectUrl = null;
let latestFileName = "imagem.png";

function resetState() {
  if (originalObjectUrl) {
    URL.revokeObjectURL(originalObjectUrl);
    originalObjectUrl = null;
  }

  if (processedObjectUrl) {
    URL.revokeObjectURL(processedObjectUrl);
    processedObjectUrl = null;
  }

  fileInput.value = "";
  originalPreview.src = "";
  outputPreview.src = "";

  resultSection.hidden = true;
  actions.hidden = true;
  downloadButton.disabled = true;
  outputStatus.textContent = "processando…";
  outputStatus.classList.remove("preview__badge--success");
  loader.hidden = true;
}

function formatBytes(bytes) {
  const units = ["B", "KB", "MB", "GB"];
  const exponent = bytes === 0 ? 0 : Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, exponent);
  return `${value.toFixed(exponent === 0 ? 0 : 1)} ${units[exponent]}`;
}

function showError(message) {
  loader.hidden = true;
  outputStatus.textContent = message;
  outputStatus.classList.remove("preview__badge--success");
  outputStatus.style.background = "rgba(255, 105, 105, 0.15)";
  outputStatus.style.color = "#ffc5c5";
  downloadButton.disabled = true;
}

function restoreStatusStyle() {
  outputStatus.style.background = "";
  outputStatus.style.color = "";
}

async function processImage(file) {
  loader.hidden = false;
  restoreStatusStyle();
  outputStatus.textContent = "processando…";
  outputStatus.classList.remove("preview__badge--success");
  downloadButton.disabled = true;

  try {
    const blob = await removeBackground(file, {
      progress: (_stage, current, total) => {
        if (!total || Number.isNaN(total)) return;
        const percent = Math.min(99, Math.round((current / total) * 100));
        outputStatus.textContent = `processando… ${percent}%`;
      },
    });

    if (processedObjectUrl) {
      URL.revokeObjectURL(processedObjectUrl);
    }

    processedObjectUrl = URL.createObjectURL(blob);
    outputPreview.src = processedObjectUrl;
    outputPreview.alt = `Resultado da remoção de fundo para ${latestFileName}`;

    loader.hidden = true;
    outputStatus.textContent = "Pronto!";
    outputStatus.classList.add("preview__badge--success");
    downloadButton.disabled = false;
  } catch (error) {
    console.error("Erro ao remover fundo:", error);
    showError("Não foi possível remover o fundo. Tente outra imagem.");
  } finally {
    loader.hidden = true;
  }
}

function handleFile(file) {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    showError("Formato não suportado. Use PNG, JPG ou WebP.");
    return;
  }

  if (file.size > MAX_FILE_SIZE) {
    showError("Arquivo muito grande. Tamanho máximo: 20 MB.");
    return;
  }

  latestFileName = file.name ? file.name.replace(/\.[^/.]+$/, "") : "imagem";
  originalSizeLabel.textContent = `${formatBytes(file.size)}`;

  if (originalObjectUrl) {
    URL.revokeObjectURL(originalObjectUrl);
  }
  originalObjectUrl = URL.createObjectURL(file);
  originalPreview.src = originalObjectUrl;
  originalPreview.alt = `Imagem original ${file.name || ""}`;

  resultSection.hidden = false;
  actions.hidden = false;
  loader.hidden = false;
  outputPreview.src = "";

  processImage(file);
}

function preventDefault(event) {
  event.preventDefault();
  event.stopPropagation();
}

dropzone.addEventListener("dragenter", (event) => {
  preventDefault(event);
  dropzone.classList.add("dropzone--dragging");
});

dropzone.addEventListener("dragover", preventDefault);

dropzone.addEventListener("dragleave", (event) => {
  preventDefault(event);
  dropzone.classList.remove("dropzone--dragging");
});

dropzone.addEventListener("drop", (event) => {
  preventDefault(event);
  dropzone.classList.remove("dropzone--dragging");
  const file = event.dataTransfer?.files?.[0];
  if (file) {
    handleFile(file);
  }
});

dropzone.addEventListener("click", () => fileInput.click());
selectButton.addEventListener("click", (event) => {
  event.preventDefault();
  fileInput.click();
});

fileInput.addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (file) {
    handleFile(file);
  }
});

downloadButton.addEventListener("click", () => {
  if (!processedObjectUrl) return;
  const anchor = document.createElement("a");
  anchor.href = processedObjectUrl;
  anchor.download = `${latestFileName || "imagem"}-sem-fundo.png`;
  document.body.append(anchor);
  anchor.click();
  requestAnimationFrame(() => anchor.remove());
});

clearButton.addEventListener("click", () => {
  resetState();
});

window.addEventListener("beforeunload", () => {
  if (originalObjectUrl) URL.revokeObjectURL(originalObjectUrl);
  if (processedObjectUrl) URL.revokeObjectURL(processedObjectUrl);
});

resetState();

