/// Reč i broj kao pogledi u ime, bez ijednog novog teksta.
pub fn parts(name: &str) -> (&str, u32) {
    let digits = name.find(|c: char| c.is_ascii_digit());
    let (word, number) = name.split_at(digits.unwrap_or(name.len()));
    (word, number.parse().unwrap_or(0))
}

/// Mala slova jedno po jedno, samo dok ih neko traži.
fn lower(word: &str) -> impl Iterator<Item = char> + '_ {
    word.chars().flat_map(char::to_lowercase)
}

/// Ređa imena fajlova onako kako bi ih poređao čovek.
pub fn sort(names: &mut [&str]) {
    names.sort_by(|a, b| {
        let ((a, i), (b, j)) = (parts(a), parts(b));
        // Staje na prvom slovu koje se razlikuje.
        lower(a).cmp(lower(b)).then(i.cmp(&j))
    });
}
