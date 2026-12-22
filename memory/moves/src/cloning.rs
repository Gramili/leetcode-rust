pub fn run(text: &str) -> String {
    let a = String::from(text);
    // Traži se nova memorija i prepisuju se slova.
    let mut b = a.clone();
    b.push('?');
    format!("{a} {b}")
}
