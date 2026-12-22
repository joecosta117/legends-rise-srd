// The extension can announce itself before the lazy sheet route mounts.
// Keep only the signal, never the settings included in the event.
let detected = false;
document.addEventListener(
  "Beyond20_Loaded",
  () => {
    detected = true;
  },
  { once: true },
);

export function beyond20Detected() {
  return detected;
}

export function subscribeBeyond20(update: () => void) {
  document.addEventListener("Beyond20_Loaded", update);
  return () => document.removeEventListener("Beyond20_Loaded", update);
}
