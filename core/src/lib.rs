//! هستهٔ دامنهٔ GAcc — بدون Tauri.
//!
//! این crate مستقل از پوستهٔ گرافیکی است تا `cargo test` سریع و بدون نیاز به
//! `tauri-build` / WebView2 / MSVC اجرا شود. پوستهٔ Tauri (`src-tauri`) فقط
//! فرمان‌های `invoke` را روی همین API سوار می‌کند.
//!
//! - [`catalog`] : کاتالوگ فرم‌ها (اعتبارسنجی سمت هسته)
//! - [`db`]      : پایگاه‌دادهٔ محلی SQLite (ردیف‌های گرید + دفتر رویداد)

pub mod catalog;
pub mod db;

use serde::{Deserialize, Serialize};

/// یک ردیف دفتر حسابرسی محلی.
#[derive(Debug, Serialize, Deserialize)]
pub struct AuditEntry {
    pub at: String,
    pub event: String,
    pub detail: String,
}

#[cfg(test)]
mod tests {
    use crate::catalog;

    #[test]
    fn catalog_is_reachable_from_the_core_crate() {
        // عدد را این‌جا تکرار نکنید: مرجع، خودِ `catalog::EXPECTED_FORMS` است.
        assert_eq!(catalog::FORMS.len(), catalog::EXPECTED_FORMS);
    }
}
