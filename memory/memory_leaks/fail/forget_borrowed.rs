use std::mem;

pub fn run(text: &str) -> usize {
    let s = String::from(text);
    let look = s.as_str();
    // Slova niko neće osloboditi, pa zašto look ne bi važio?
    mem::forget(s);
    look.len()
}
