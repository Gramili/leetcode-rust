pub fn run(text: &str) -> String {
    let mut a = String::with_capacity(8);
    a.push_str(text);
    // Levi tekst se preuzima, a desni se samo pročita.
    let b = a + ", ";
    b + text
}
