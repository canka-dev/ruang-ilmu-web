// Single source of truth for the app version (shared by the page and service worker).
globalThis.RI_VERSION = '1f-v18d';

if (typeof document !== 'undefined') {
  document.querySelectorAll('[data-app-version]').forEach((element) => {
    element.textContent = `Versi ${globalThis.RI_VERSION}`;
  });
}
