pub fn run(text: &str) -> String {
    let mut s = String::from(text);
    let n = s.len();
    // Bez reči let: ista promenljiva, nova vrednost.
    s = String::from("kraj");
    format!("{s} {n}")
}
