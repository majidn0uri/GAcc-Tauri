import { isTauri } from "./tauri";

/** Diagnostic handshake only. DOM geometry is NOT interaction/AT/paint certification. */
export async function reportNativeDomReady() {
  if (!isTauri()) return;
  // React/router may commit later than main.tsx. Bound retries; never delay app startup.
  for (let attempt = 0; attempt < 60; attempt++) {
    const root = document.getElementById("root");
    const visibleElements = root
      ? [...root.querySelectorAll("button,input,a,h1,h2,[role=main],main")].filter(element => {
          const rect = element.getBoundingClientRect();
          const style = getComputedStyle(element);
          return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none";
        }).length
      : 0;
    if (root && root.childElementCount > 0 && visibleElements > 0) {
      try {
        const { invoke } = await import("@tauri-apps/api/core");
        await invoke("adaptive_dom_ready", {
          report: {
            rootChildren: root.childElementCount,
            visibleElements,
            viewportWidth: window.innerWidth,
            viewportHeight: window.innerHeight,
            documentWidth: document.documentElement.scrollWidth,
          },
        });
      } catch (error) {
        console.debug("[layout] Optional DOM diagnostic unavailable", error);
      }
      return;
    }
    await new Promise(resolve => setTimeout(resolve, 250));
  }
}
