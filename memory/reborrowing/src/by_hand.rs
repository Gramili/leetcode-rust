use std::fmt::Write;

// Tip nije napisan: može biti bilo šta u šta se piše.
fn mark(mut out: impl Write) {
    let _ = out.write_char('!');
}

pub fn run(text: &str) -> String {
    let mut s = String::with_capacity(text.len() + 2);
    s.push_str(text);
    let r = &mut s;
    // Kraća pozajmica napisana rukom: odlazi ona, a ne r.
    mark(&mut *r);
    // Poslednji poziv sme da dobije i sam r.
    mark(r);
    s
}
