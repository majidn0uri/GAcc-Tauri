//! کاتالوگ فرم‌های هسته — آینهٔ فشردهٔ کاتالوگ React/.NET.
//!
//! گروه ۱ واحد ۱ برای تستِ بارگذاری به ۲۰ فرم رسیده است: `BGT-AGR-01` و
//! `BGT-AGR-02` اصلی‌اند و `BGT-AGR-03…20` کپیِ برابر همان‌اند.
//! فقط فراداده‌ها نگه داشته می‌شود؛ UI همچنان از منبع TypeScript تغذیه می‌شود.

pub struct FormMeta {
    pub code: &'static str,
    pub title: &'static str,
    pub section: &'static str,
    pub field_count: usize,
    pub rule_count: usize,
}

/// تعداد مورد انتظار فرم‌ها. هر تستی که اندازهٔ کاتالوگ را می‌سنجد باید
/// همین ثابت را بخواند، نه یک عدد جدا — وگرنه با هر تغییر، یکی از آن‌ها
/// جامی‌ماند (دقیقاً همان اتفاقی که با رسیدن گروه ۱ به ۲۰ فرم افتاد).
pub const EXPECTED_FORMS: usize = 26;

pub const FORMS: &[FormMeta] = &[
    FormMeta {
        code: "BGT-AGR-01",
        title: "فرم 1",
        section: "بودجه و اعتبارات",
        field_count: 11,
        rule_count: 3,
    },
    FormMeta {
        code: "BGT-AGR-03",
        title: "فرم 3",
        section: "بودجه و اعتبارات",
        field_count: 11,
        rule_count: 3,
    },
    FormMeta {
        code: "BGT-AGR-04",
        title: "فرم 4",
        section: "بودجه و اعتبارات",
        field_count: 11,
        rule_count: 3,
    },
    FormMeta {
        code: "BGT-AGR-05",
        title: "فرم 5",
        section: "بودجه و اعتبارات",
        field_count: 11,
        rule_count: 3,
    },
    FormMeta {
        code: "BGT-AGR-06",
        title: "فرم 6",
        section: "بودجه و اعتبارات",
        field_count: 11,
        rule_count: 3,
    },
    FormMeta {
        code: "BGT-AGR-07",
        title: "فرم 7",
        section: "بودجه و اعتبارات",
        field_count: 11,
        rule_count: 3,
    },
    FormMeta {
        code: "BGT-AGR-08",
        title: "فرم 8",
        section: "بودجه و اعتبارات",
        field_count: 11,
        rule_count: 3,
    },
    FormMeta {
        code: "BGT-AGR-09",
        title: "فرم 9",
        section: "بودجه و اعتبارات",
        field_count: 11,
        rule_count: 3,
    },
    FormMeta {
        code: "BGT-AGR-10",
        title: "فرم 10",
        section: "بودجه و اعتبارات",
        field_count: 11,
        rule_count: 3,
    },
    FormMeta {
        code: "BGT-AGR-11",
        title: "فرم 11",
        section: "بودجه و اعتبارات",
        field_count: 11,
        rule_count: 3,
    },
    FormMeta {
        code: "BGT-AGR-12",
        title: "فرم 12",
        section: "بودجه و اعتبارات",
        field_count: 11,
        rule_count: 3,
    },
    FormMeta {
        code: "BGT-AGR-13",
        title: "فرم 13",
        section: "بودجه و اعتبارات",
        field_count: 11,
        rule_count: 3,
    },
    FormMeta {
        code: "BGT-AGR-14",
        title: "فرم 14",
        section: "بودجه و اعتبارات",
        field_count: 11,
        rule_count: 3,
    },
    FormMeta {
        code: "BGT-AGR-15",
        title: "فرم 15",
        section: "بودجه و اعتبارات",
        field_count: 11,
        rule_count: 3,
    },
    FormMeta {
        code: "BGT-AGR-16",
        title: "فرم 16",
        section: "بودجه و اعتبارات",
        field_count: 11,
        rule_count: 3,
    },
    FormMeta {
        code: "BGT-AGR-17",
        title: "فرم 17",
        section: "بودجه و اعتبارات",
        field_count: 11,
        rule_count: 3,
    },
    FormMeta {
        code: "BGT-AGR-18",
        title: "فرم 18",
        section: "بودجه و اعتبارات",
        field_count: 11,
        rule_count: 3,
    },
    FormMeta {
        code: "BGT-AGR-19",
        title: "فرم 19",
        section: "بودجه و اعتبارات",
        field_count: 11,
        rule_count: 3,
    },
    FormMeta {
        code: "BGT-AGR-20",
        title: "فرم 20",
        section: "بودجه و اعتبارات",
        field_count: 11,
        rule_count: 3,
    },
    FormMeta {
        code: "BGT-AGR-02",
        title: "فرم 2",
        section: "بودجه و اعتبارات",
        field_count: 6,
        rule_count: 4,
    },
    FormMeta {
        code: "BGT-ALL-01",
        title: "فرم 1",
        section: "بودجه و اعتبارات",
        field_count: 9,
        rule_count: 4,
    },
    FormMeta {
        code: "BGT-ALL-02",
        title: "فرم 2",
        section: "بودجه و اعتبارات",
        field_count: 5,
        rule_count: 4,
    },
    FormMeta {
        code: "ACC-BOK-01",
        title: "فرم 1",
        section: "حسابداری",
        field_count: 4,
        rule_count: 4,
    },
    FormMeta {
        code: "ACC-BOK-02",
        title: "فرم 2",
        section: "حسابداری",
        field_count: 4,
        rule_count: 4,
    },
    FormMeta {
        code: "ACC-CLS-01",
        title: "فرم 1",
        section: "حسابداری",
        field_count: 6,
        rule_count: 4,
    },
    FormMeta {
        code: "ACC-CLS-02",
        title: "فرم 2",
        section: "حسابداری",
        field_count: 6,
        rule_count: 4,
    },
];

/// یافتن فرم با کد؛ تطبیق دقیق و حساس به بزرگی حروف.
pub fn find(code: &str) -> Option<&'static FormMeta> {
    FORMS.iter().find(|form| form.code == code)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn catalog_has_twenty_six_forms_two_sections() {
        // ۲۰ فرم گروه ۱ واحد ۱ (۲ اصل + ۱۸ کپی) + ۲ فرم گروه ۲ + ۴ فرم واحد ۲
        assert_eq!(FORMS.len(), EXPECTED_FORMS);
        assert_eq!(
            FORMS
                .iter()
                .filter(|f| f.section == "بودجه و اعتبارات")
                .count(),
            22
        );
        assert_eq!(FORMS.iter().filter(|f| f.section == "حسابداری").count(), 4);
    }

    #[test]
    fn group_one_copies_are_present_and_unique() {
        let group_one: Vec<_> = (1..=20).map(|n| format!("BGT-AGR-{n:02}")).collect();
        for code in &group_one {
            assert!(FORMS.iter().any(|f| f.code == code), "{code} missing");
        }
        let mut seen = std::collections::HashSet::new();
        for form in FORMS {
            assert!(seen.insert(form.code), "duplicate code {}", form.code);
        }
    }

    #[test]
    fn unknown_code_is_none() {
        assert!(find("XXX-000").is_none());
        assert!(find("BGT-AGR-01").is_some());
    }
}
