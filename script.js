const cols = document.querySelectorAll(".col");
const copyPalette = document.querySelector(".copy-palette");
const copyButton = copyPalette?.querySelector(".copy-all");
const copyPopup = copyPalette?.querySelector(".copied");

let popupTimeoutId = null;

document.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault();
    setRandomColor();
  }
});

document.addEventListener("click", (e) => {
  const target = e.target.closest("[data-type]");
  if (!target) return;

  const type = target.dataset.type;

  if (type === "text") {
    copyToClipBoard(target.textContent.trim());
  } else if (type === "lock") {
    const icon =
      target.tagName.toLowerCase() === "i" ? target : target.querySelector("i");
    if (!icon) return;
    const isLocking = icon.classList.contains("fa-lock-open");
    icon.classList.toggle("fa-lock", isLocking);
    icon.classList.toggle("fa-lock-open", !isLocking);
  }
});

copyButton?.addEventListener("click", () => {
  const colors = getColorsFromHash();
  const paletteText = colors.length
    ? colors.join(" ")
    : getCurrentColors().join(" ");
  copyToClipBoard(paletteText);

  if (copyPopup) {
    copyPopup.classList.remove("hide");
    clearTimeout(popupTimeoutId);
    popupTimeoutId = setTimeout(() => {
      copyPopup.classList.add("hide");
    }, 1500);
  }
});
console.log(cols);

function getCurrentColors() {
  return [...cols].map((col) => col.querySelector("h2").textContent.trim());
}

function setRandomColor(colorsFromHash = []) {
  const colors = [];

  cols.forEach((col, index) => {
    const icon = col.querySelector("i");
    const isLocked = icon?.classList.contains("fa-lock");
    const button = col.lastElementChild;
    const h2 = col.firstElementChild;

    if (isLocked) {
      colors.push(h2.textContent.trim());
      return;
    }

    const color =
      colorsFromHash[index] && chroma.valid(colorsFromHash[index])
        ? chroma(colorsFromHash[index]).hex()
        : chroma.random().hex();

    colors.push(color);
    col.style.background = color;
    h2.textContent = color;
    setTextColor(h2, color);
    if (button) setTextColor(button, color);
  });

  updateColorsHash(colors);
}

function copyToClipBoard(text) {
  return navigator.clipboard?.writeText(text);
}

function setTextColor(element, color) {
  const luminance = chroma(color).luminance();
  element.style.color = luminance < 0.5 ? "white" : "black";
}

function updateColorsHash(colors = []) {
  document.location.hash = colors.map((col) => col.replace("#", "")).join("-");
}

function getColorsFromHash() {
  if (document.location.hash.length > 1) {
    return document.location.hash
      .substring(1)
      .split("-")
      .map((color) => "#" + color);
  }
  return [];
}

const initialColors = getColorsFromHash();
setRandomColor(initialColors);
