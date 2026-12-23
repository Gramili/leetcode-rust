pub fn run(text: &str) -> String {
    // Međurezultat nema ime, i niko ga posle ovog reda ne vidi.
    let ends = text.to_uppercase().ends_with('A');
    format!("{text} {ends}")
}
