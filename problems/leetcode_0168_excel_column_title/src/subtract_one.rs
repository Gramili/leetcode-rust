//! Bijektivna osnova 26: pre svakog deljenja oduzmi jedan.

/// Cifre su od 1 do 26, a ostatak pri deljenju sa 26 je od 0 do 25. Kad se
/// pre deljenja oduzme jedan, ostatak je tačno redni broj slova od A.
pub fn convert_to_title(column_number: i32) -> String {
    let mut n = column_number as u32;
    // najveći ulaz, 2^31 - 1, ima 7 slova
    let mut title = Vec::with_capacity(7);
    while n > 0 {
        // poslednje slovo vredi od 1 do 26; posle oduzimanja od 0 do 25
        n -= 1;
        title.push(b'A' + (n % 26) as u8);
        // ostatak broja opisuje slova levo od ovog
        n /= 26;
    }
    // slova su nastala zdesna nalevo
    title.reverse();
    String::from_utf8(title).unwrap()
}
