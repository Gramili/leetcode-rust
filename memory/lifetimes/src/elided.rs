// Jedan ulaz sa pogledom, pa prevodilac oznaku dopiše sam.
fn first_word(x: &str) -> &str {
    x.split(' ').next().unwrap_or(x)
}

pub fn run(text: &str) -> String {
    let s = String::from(text);
    let first = first_word(&s);
    let n = s.len();
    format!("{first} {n}")
}
