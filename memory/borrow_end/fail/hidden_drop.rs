fn pack(s: String, n: usize) -> String {
    format!("{s} {n}")
}

pub fn run(text: &str) -> String {
    let s = String::from(text);
    let size: Box<dyn Fn() -> usize + '_> = Box::new(|| s.len());
    let n = size();
    // Nijedan Drop se ovde ne vidi, a ipak ne prolazi.
    pack(s, n)
} // ovde nestaje size
