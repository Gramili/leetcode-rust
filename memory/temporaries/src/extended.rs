pub fn run(text: &str) -> String {
    // Znak & je odmah iza =, pa vrednost živi koliko i s.
    let s = &String::from(text);
    let n = s.len();
    format!("{s} {n}")
}
