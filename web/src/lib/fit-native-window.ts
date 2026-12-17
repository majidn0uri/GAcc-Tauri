/** Compatibility shim. Native startup_layout.rs exclusively owns geometry.
 * Frontend hydration must not move, resize or focus an interactive window. */
export async function fitNativeWindow(): Promise<void> {}
