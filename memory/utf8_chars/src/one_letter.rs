pub fn run(text: &str) -> String {
    let c = text.chars().next().unwrap_or('?');
    // Redni broj znaka u Unicode tabeli.
    let code = c as u32;
    let mut place = [0u8; 4];
    // Isti znak, ovog puta onako kako stoji u tekstu.
    let used = c.encode_utf8(&mut place).len();
    format!("{code} {used}")
}
