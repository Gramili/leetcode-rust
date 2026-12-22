pub fn run(text: &str) -> String {
    let a = String::from(text);
    // Vlasništvo prelazi na b. Slova se ne prepisuju.
    let b = a;
    format!("{b}!")
}
