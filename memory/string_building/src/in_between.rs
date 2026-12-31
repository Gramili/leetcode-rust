pub fn run(text: &str) -> String {
    let mut s = String::with_capacity(16);
    for i in 1..=2 {
        // Nov tekst, samo da bi odmah bio prepisan i pušten.
        let part = format!("{text}{i};");
        s.push_str(&part);
    }
    s
}
