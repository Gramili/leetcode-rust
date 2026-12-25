/// Tekst napisan unazad, znak po znak.
pub fn run(text: &str) -> String {
    let s = String::from(text);
    let n = s.chars().count();
    let mut letters: Vec<char> = Vec::with_capacity(n);
    // Svaki znak se raspakuje na četiri bajta.
    letters.extend(s.chars());
    letters.reverse();
    // Nazad u UTF-8: opet po bajt, dva ili tri.
    letters.iter().collect()
}
