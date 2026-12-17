/** Pure logical-unit geometry; never use physical pixels without dividing by scale factor. */
function valid(value: number) {
  if (!Number.isFinite(value) || value < 0) throw new RangeError("Invalid dimension");
}
export function layoutMode(width: number) {
  valid(width);
  return width < 700 ? "mobile" : width < 1050 ? "tablet" : "desktop";
}
export function fieldColumns(width: number) {
  if (width === Infinity) return 1;
  valid(width);
  return Math.max(1, Math.min(6, Math.floor(width / 192)));
}
export function fitInitialWindow(width: number, height: number, workWidth: number, workHeight: number, minWidth: number, minHeight: number) {
  [width, height, workWidth, workHeight, minWidth, minHeight].forEach(valid);
  if (workWidth < 1 || workHeight < 1) throw new RangeError("Empty work area");
  const availableWidth = Math.max(1, Math.floor(workWidth - 24));
  const availableHeight = Math.max(1, Math.floor(workHeight - 48));
  const minimumWidth = Math.min(minWidth, availableWidth), minimumHeight = Math.min(minHeight, availableHeight);
  return { width: Math.max(minimumWidth, Math.min(width, availableWidth)), height: Math.max(minimumHeight, Math.min(height, availableHeight)), minWidth: minimumWidth, minHeight: minimumHeight };
}
