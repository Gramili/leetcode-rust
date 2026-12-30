//! Gotova podela na reči iz biblioteke, a broje se samo delovi.

pub fn count_segments(s: String) -> i32 {
    // Uzastopni razmaci se računaju kao jedan, a oni na krajevima se
    // izostavljaju, pa praznih delova nema. Ništa se ne skuplja u niz.
    s.split_whitespace().count() as i32
}
