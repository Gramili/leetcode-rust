pub fn run(text: &str) -> String {
    let s = String::from(text);
    // Isto ime dobija broj. Tekst zbog toga nije pušten.
    let s = s.len();
    let twice = 2 * s;
    format!("{s} {twice}")
}
