/// Potpis najavljuje closure koji sme da se zove više puta.
fn twice(make: impl Fn() -> String) -> usize {
    let a = make();
    let b = make();
    a.len() + b.len()
}

pub fn run(text: &str) -> usize {
    let s = String::from(text);
    let give = move || s;
    twice(give)
}
