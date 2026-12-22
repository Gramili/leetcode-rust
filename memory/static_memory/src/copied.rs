pub fn run(n: usize) -> String {
    let word = "glasno";
    // Slova u programu se ne menjaju, pa se prvo prepišu.
    let mut s = word[..n].to_string();
    s.push('!');
    s
}
