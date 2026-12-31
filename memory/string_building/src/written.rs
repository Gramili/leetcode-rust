use std::fmt::Write;

pub fn run(text: &str) -> String {
    let mut s = String::with_capacity(16);
    for i in 1..=2 {
        // Isti zapis kao za format!, a piše se pravo u s.
        write!(s, "{text}{i};").expect("upis u String uvek uspe");
    }
    s
}
