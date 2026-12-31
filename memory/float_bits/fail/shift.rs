pub fn run(n: u32) -> String {
    let x = n as f32 / -2.0;
    // Znak je najviši bit, pa bi trebalo pomeriti za 31.
    let sign = x >> 31;
    format!("{sign}")
}
