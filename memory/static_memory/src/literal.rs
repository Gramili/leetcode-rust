pub fn run(n: usize) -> &'static str {
    // Slova su deo programa. Na heap-u se ne traži ništa.
    let word = "glasno";
    let same = word;
    &same[..n]
}
