import { registerSW } from "virtual:pwa-register";

export const updateSW = registerSW({
  immediate: true,

  onNeedRefresh() {
    window.dispatchEvent(new Event("pwa-update-available"));
  },

  onOfflineReady() {
    // Service worker is ready for offline use.
  },
});
