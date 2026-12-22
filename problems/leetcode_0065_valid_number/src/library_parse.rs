//! Pusti biblioteku: f64 ima ista pravila, osim nekoliko reči koje se izbace.
//! Vreme O(n), dodatna memorija O(1).

pub fn is_number(s: String) -> bool {
    // Od slova je u broju dozvoljeno samo e. Bez ove provere bi prošli
    // i "inf", "infinity" i "nan", jer ih parse::<f64> smatra brojevima.
    let only_e = |byte: u8| !byte.is_ascii_alphabetic() || matches!(byte, b'e' | b'E');

    // Vrednost nas ne zanima, nego samo da li je čitanje uspelo.
    s.bytes().all(only_e) && s.parse::<f64>().is_ok()
}
