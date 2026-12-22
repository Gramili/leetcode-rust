//! Zdesna nalevo: svako slovo puta težina svog mesta (1, 26, 676, ...).

/// Sabira doprinose pojedinačnih slova. Poslednje slovo je na mestu
/// težine 1, a svako sledeće ulevo na mestu 26 puta težem.
pub fn title_to_number(column_title: String) -> i32 {
    let mut sum = 0_i64;
    // i64, jer se posle sedmog slova izračuna i 26^7, oko 8 milijardi,
    // iako nijedno slovo tu težinu ne koristi
    let mut weight = 1_i64;
    for letter in column_title.bytes().rev() {
        // A je 1, a ne 0
        let digit = i64::from(letter - b'A') + 1;
        sum += digit * weight;
        weight *= 26;
    }
    // zadatak garantuje da konačan zbir staje u i32
    sum as i32
}
