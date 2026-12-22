pub fn run(text: &str) -> String {
    let mut s = String::with_capacity(text.len() + 2);
    s.push_str(text);
    let r = &mut s;
    // Isto što poziv uradi sam, ovde napisano rukom.
    let short = &mut *r;
    short.push('!');
    // Kraća pozajmica više ne treba, pa r opet sme da piše.
    r.push('?');
    // Kroz &mut može da se napravi i pogled koji samo čita.
    let look = &*r;
    let n = look.len();
    format!("{s} {n}")
}
