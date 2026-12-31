pub fn run(text: &str) -> String {
    let label = kind(text.len());
    format!("{label}: {text}")
}

// Oba teksta su deo programa, pa ne pripadaju nijednom okviru.
fn kind(size: usize) -> &'static str {
    if size > 4 { "dugo" } else { "kratko" }
}
