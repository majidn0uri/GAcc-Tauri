import { isTauri } from "./tauri";
import { fitInitialWindow } from "./adaptive-layout-policy";

/** Initial placement only. Never snap or reset a user's live resize/move. */
export async function fitNativeWindow() {
  if (!isTauri()) return;
  try {
    const { getCurrentWindow, currentMonitor, LogicalSize, PhysicalPosition } = await import("@tauri-apps/api/window");
    const win = getCurrentWindow();
    const monitor = await currentMonitor();
    if (!monitor) return;
    const scale = monitor.scaleFactor;
    if (!Number.isFinite(scale) || scale <= 0) return;
    const inner = await win.innerSize();
    const windowScale = await win.scaleFactor();
    if (!Number.isFinite(windowScale) || windowScale <= 0) return;
    const size = inner.toLogical(windowScale);
    const area = monitor.workArea;
    const fit = fitInitialWindow(size.width, size.height, area.size.width / scale, area.size.height / scale, 1024, 640);
    await win.setMinSize(new LogicalSize(fit.minWidth, fit.minHeight));
    if (size.width > fit.width || size.height > fit.height) {
      await win.setSize(new LogicalSize(fit.width, fit.height));
      // Work-area position remains physical; do not divide global desktop origins by DPI.
      await win.setPosition(new PhysicalPosition(
        Math.round(area.position.x + (area.size.width - fit.width * scale) / 2),
        Math.round(area.position.y + (area.size.height - fit.height * scale) / 2)
      ));
    }
  } catch (error) {
    // Keep startup usable if a platform lacks monitor APIs; do not weaken permission checks.
    console.warn("[layout] Initial work-area fit unavailable", error);
  }
}
