pub fn run(text: &str) -> String {
    let mut s = String::from(text);
    // Poziv menja ono što closure čuva, pa se i on piše sa mut.
    let mut cut = move || {
        s.pop();
        s.len()
    };
    let a = cut();
    let b = cut();
    format!("{a} {b}")
}
