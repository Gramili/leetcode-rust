/// Zbir po prodavnici. Kad jednom krene, ide do poslednje strane.
pub fn report<'a>(
    stores: &[(&'a str, u32)],
    mut read: impl FnMut(&str, u32) -> u32,
) -> Vec<(&'a str, u32)> {
    let mut rows = Vec::new();
    for &(name, pages) in stores {
        let mut sum = 0;
        for page in 1..=pages {
            // Čitanje strane je spor deo; sve ostalo je zanemarljivo.
            sum += read(name, page);
        }
        rows.push((name, sum));
    }
    rows
}
