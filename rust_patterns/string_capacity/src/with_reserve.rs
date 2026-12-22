/// Reči u jedan red, sa mestom zauzetim unapred.
pub fn line(words: &[&str]) -> String {
    // Konačna dužina se zna: svaka reč i po jedan zarez.
    let bytes = words.iter().map(|word| word.len() + 1).sum();
    let mut line = String::with_capacity(bytes);
    for word in words {
        line.push_str(word);
        line.push(',');
    }
    line
}
