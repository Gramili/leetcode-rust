pub fn run(text: &str) -> String {
    let a = String::from(text);
    let b = a;
    // Vlasnik je sada b, pa a više ne sme da se čita.
    format!("{a} {b}")
}
