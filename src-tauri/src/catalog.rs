//! کاتالوگ فرم‌های هسته — آینهٔ فشردهٔ همان هشت فرم کاتالوگ React/.NET.
//! فقط فراداده‌ها نگه داشته می‌شود؛ UI همچنان از منبع TypeScript تغذیه می‌شود.

pub struct FormMeta {
    pub code: &'static str,
    pub title: &'static str,
    pub section: &'static str,
    pub field_count: usize,
    pub rule_count: usize,
}

pub const FORMS: &[FormMeta] = &[
    FormMeta { code: "BGT-AGR-01", title: "فرم 1", section: "بودجه و اعتبارات", field_count: 11, rule_count: 3 },
    FormMeta { code: "BGT-AGR-02", title: "فرم 2", section: "بودجه و اعتبارات", field_count: 6, rule_count: 4 },
    FormMeta { code: "BGT-ALL-01", title: "فرم 1", section: "بودجه و اعتبارات", field_count: 9, rule_count: 4 },
    FormMeta { code: "BGT-ALL-02", title: "فرم 2", section: "بودجه و اعتبارات", field_count: 5, rule_count: 4 },
    FormMeta { code: "ACC-BOK-01", title: "فرم 1", section: "حسابداری", field_count: 4, rule_count: 4 },
    FormMeta { code: "ACC-BOK-02", title: "فرم 2", section: "حسابداری", field_count: 4, rule_count: 4 },
    FormMeta { code: "ACC-CLS-01", title: "فرم 1", section: "حسابداری", field_count: 6, rule_count: 4 },
    FormMeta { code: "ACC-CLS-02", title: "فرم 2", section: "حسابداری", field_count: 6, rule_count: 4 },
];

/// یافتن فرم با کد؛ تطبیق دقیق و حساس به بزرگی حروف.
pub fn find(code: &str) -> Option<&'static FormMeta> {
    FORMS.iter().find(|form| form.code == code)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn eight_forms_two_sections() {
        assert_eq!(FORMS.len(), 8);
        assert_eq!(FORMS.iter().filter(|f| f.section == "بودجه و اعتبارات").count(), 4);
        assert_eq!(FORMS.iter().filter(|f| f.section == "حسابداری").count(), 4);
    }

    #[test]
    fn unknown_code_is_none() {
        assert!(find("XXX-000").is_none());
        assert!(find("BGT-AGR-01").is_some());
    }
}
