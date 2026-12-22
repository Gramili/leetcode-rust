pub fn run(text: &str) -> String {
    let s = String::from(text);
    let bytes = s.len();
    // Znakovi se broje prolaskom kroz ceo tekst.
    let chars = s.chars().count();
    // Prvi bajt sam ne mora da bude ceo znak.
    let whole = s.get(..1).is_some();
    format!("{bytes} {chars} {whole}")
}
