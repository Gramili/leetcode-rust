pub fn run(text: &str) -> String {
    let s = String::from(text);
    // Pamti samo adresu promenljive s.
    let longer = |n: usize| s.len() > n;
    let a = longer(3);
    let b = longer(6);
    format!("{s} {a} {b}")
}
