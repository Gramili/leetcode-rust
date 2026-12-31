pub fn run(text: &str) -> String {
    let s = String::from(text);
    let here = size_of_val(&s);
    let there = s.capacity();
    format!("{s}: {here} + {there}")
}
