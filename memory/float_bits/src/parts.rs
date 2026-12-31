/// Rastavi -n / 2 na znak, 1,nešto i stepen dvojke.
pub fn run(n: u32) -> String {
    let x = n as f32 / -2.0;
    let bits = x.to_bits();
    // Redom: 1 bit, 8 bitova, 23 bita.
    let sign = bits >> 31;
    let exp = (bits >> 23) & 0xff;
    let frac = bits & 0x7f_ffff;
    // Jedinica ispred zareza se ne čuva, jer je uvek tu.
    let size = 1.0 + frac as f32 / (1 << 23) as f32;
    let power = exp as i32 - 127;
    let minus = if sign == 1 { "-" } else { "" };
    format!("{minus}{size} * 2^{power}")
}
