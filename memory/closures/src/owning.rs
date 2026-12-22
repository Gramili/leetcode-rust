fn make(text: &str) -> impl Fn() -> usize {
    let s = String::from(text);
    // Vlasnik slova postaje closure, pa s ne nestaje sa okvirom.
    move || s.len()
}

pub fn run(text: &str) -> usize {
    let size = make(text);
    let once = size();
    once + size()
}
