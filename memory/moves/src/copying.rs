pub fn run(text: &str) -> String {
    let a = text.len();
    // Broj je Copy: prepiše se, i oba ostaju upotrebljiva.
    let mut b = a;
    b += 1;
    format!("{a} {b}")
}
