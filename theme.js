'use strict';

const palette = document.querySelectorAll('[data-color]');
function setPalette(color) {
  document.documentElement.dataset.theme = color;
  for (const swatch of palette) {
    swatch.setAttribute('aria-pressed', String(swatch.dataset.color === color));
  }
}
try {
  const choice = localStorage.getItem('bhomic.palette');
  if (['lemon', 'mint', 'pink', 'blue'].includes(choice)) setPalette(choice);
} catch {
  /* Palette controls also work without local storage. */
}
for (const swatch of palette) {
  swatch.onclick = () => {
    setPalette(swatch.dataset.color);
    try {
      localStorage.setItem('bhomic.palette', swatch.dataset.color);
    } catch {}
  };
}
