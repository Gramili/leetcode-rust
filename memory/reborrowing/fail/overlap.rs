pub fn run(text: &str) -> String {
    let mut s = String::from(text);
    let r = &mut s;
    // Pogled na sama slova, napravljen kroz r.
    let part = r.as_mut_str();
    r.push('!');
    part.make_ascii_uppercase();
    s
}
