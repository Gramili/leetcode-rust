/// Funkcija koja se proverava. U projektu je testovi zovu po imenu.
type Minutes = fn(&str) -> Option<u32>;

// U projektu iznad svake od ovih funkcija stoji `#[test]`.

pub fn minutes_only(minutes: Minutes) {
    assert_eq!(minutes("45m"), Some(45));
}

pub fn hours_and_minutes(minutes: Minutes) {
    assert_eq!(minutes("1h30m"), Some(90));
}

pub fn empty_text(minutes: Minutes) {
    assert_eq!(minutes(""), None);
}

pub fn no_unit(minutes: Minutes) {
    assert_eq!(minutes("90"), None);
}

pub fn wrong_order(minutes: Minutes) {
    assert_eq!(minutes("30m1h"), None);
}

pub fn hours_only(minutes: Minutes) {
    assert_eq!(minutes("2h"), Some(120));
}
