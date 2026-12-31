pub fn run(text: &str) -> String {
    let label = greeting();
    format!("{label}, {text}")
}

// Nema ulaza, pa nema ni teksta čiji bi ovo bio deo.
fn greeting() -> &str {
    let s = String::from("zdravo");
    &s
}
