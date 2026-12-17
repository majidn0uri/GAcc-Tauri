//! Initial native placement, independent of frontend hydration and IPC permissions.
//! Physical rectangles remain physical, including negative desktop origins.
use tauri::{LogicalSize, PhysicalPosition, PhysicalSize, WebviewWindow};

// Test-only opt-in diagnostics. No database paths, payloads or credentials.
pub fn diagnostic(message: &str) {
    use std::io::Write;
    if let Some(path) = std::env::var_os("GACC_LAYOUT_DIAGNOSTICS") {
        if let Ok(mut file) = std::fs::OpenOptions::new()
            .create(true)
            .append(true)
            .open(path)
        {
            let _ = writeln!(file, "{message}");
        }
    }
}

pub fn fit(window: &WebviewWindow) -> tauri::Result<()> {
    diagnostic("fit-enter");
    let Some(monitor) = window.current_monitor()? else {
        return Ok(());
    };
    diagnostic("monitor-query-complete");
    let scale = monitor.scale_factor();
    if !scale.is_finite() || scale <= 0.0 {
        return Ok(());
    }
    let area = monitor.work_area();
    if area.size.width == 0 || area.size.height == 0 {
        return Ok(());
    }
    let outer = window.outer_size()?;
    let inner = window.inner_size()?;
    diagnostic(&format!(
        "before inner={inner:?} outer={outer:?} work={area:?}"
    ));
    // set_size targets CLIENT size; work_area must contain the OUTER rectangle.
    let frame_w = outer.width.saturating_sub(inner.width);
    let frame_h = outer.height.saturating_sub(inner.height);
    let available_w = area
        .size
        .width
        .saturating_sub((24.0 * scale).ceil() as u32)
        .max(1);
    let available_h = area
        .size
        .height
        .saturating_sub((48.0 * scale).ceil() as u32)
        .max(1);
    let client_w = available_w.saturating_sub(frame_w).max(1);
    let client_h = available_h.saturating_sub(frame_h).max(1);
    // Lower static config minima BEFORE resizing; never relax live user moves later.
    window.set_min_size(Some(LogicalSize::new(
        640.0_f64.min(client_w as f64 / scale),
        560.0_f64.min(client_h as f64 / scale),
    )))?;
    diagnostic("min-size-set");
    if outer.width > available_w || outer.height > available_h {
        window.set_size(PhysicalSize::new(
            inner.width.min(client_w),
            inner.height.min(client_h),
        ))?;
    }
    diagnostic("resize-dispatched");
    let actual = window.outer_size()?;
    let position = window.outer_position()?;
    let right = area.position.x as i64 + area.size.width as i64;
    let bottom = area.position.y as i64 + area.size.height as i64;
    if position.x < area.position.x
        || position.y < area.position.y
        || position.x as i64 + actual.width as i64 > right
        || position.y as i64 + actual.height as i64 > bottom
        || outer.width > available_w
        || outer.height > available_h
    {
        window.set_position(PhysicalPosition::new(
            area.position.x + (area.size.width.saturating_sub(actual.width) / 2) as i32,
            area.position.y + (area.size.height.saturating_sub(actual.height) / 2) as i32,
        ))?;
    }
    diagnostic("fit-complete");
    Ok(())
}
