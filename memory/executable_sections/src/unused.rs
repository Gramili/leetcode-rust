use std::hint::black_box;

pub const USED: &str = "ovo neko cita";
pub const SPARE: &str = "ovo niko ne cita";

pub fn run(n: usize) -> usize {
    let letter = black_box(USED).as_bytes()[n];
    assert!(letter.is_ascii());
    let path = std::env::current_exe().unwrap();
    let file = std::fs::read(path).unwrap();
    // Unazad, da ono što se traži ne bi i samo ušlo u fajl.
    let wanted = black_box(["atic oken ovo", "atic en okin ovo"]);
    let found = wanted.map(|text| is_in(&file, text));
    found.iter().filter(|x| **x).count()
}

fn is_in(file: &[u8], backwards: &str) -> bool {
    let text: Vec<u8> = backwards.bytes().rev().collect();
    file.windows(text.len()).any(|part| part == text)
}
