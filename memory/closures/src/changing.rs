pub fn run(text: &str) -> usize {
    let mut total = 0;
    // Pamti adresu sa pravom izmene.
    let mut add = |w: &str| total += w.len();
    add(text);
    add("!");
    total
}
