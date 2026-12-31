/// Reč malim slovima, pa broj: zato je slika2 ispred slika10.
pub fn key(name: &str) -> (String, u32) {
    let digits = name.find(|c: char| c.is_ascii_digit());
    let (word, number) = name.split_at(digits.unwrap_or(name.len()));
    // Mala slova traže nov tekst, a broj se čita cifru po cifru.
    (word.to_lowercase(), number.parse().unwrap_or(0))
}

/// Ređa imena fajlova onako kako bi ih poređao čovek.
pub fn sort(names: &mut [&str]) {
    // Svi ključevi nastanu pre prvog poređenja, po jedan za ime.
    names.sort_by_cached_key(|name| key(name));
}
