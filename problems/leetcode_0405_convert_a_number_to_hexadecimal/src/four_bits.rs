//! Po četiri bita od vrha: svaka grupa je tačno jedna cifra.

pub fn to_hex(num: i32) -> String {
    const DIGITS: [u8; 16] = *b"0123456789abcdef";

    // Isti bitovi, bez znaka: pomeranje udesno tada spreda dovodi nule.
    let bits = num as u32;
    // Prva cifra je u grupi gde je najviša jedinica. Nula je nema, pa se
    // pali najniži bit: on ne menja broj grupa, a daje jednu za nulu.
    let highest = (bits | 1).ilog2();
    let mut text = String::with_capacity(8);
    for group in (0..=highest / 4).rev() {
        // Grupa se spusti na kraj, a ostale se odseku maskom.
        let digit = (bits >> (4 * group)) & 0b1111;
        text.push(char::from(DIGITS[digit as usize]));
    }
    text
}
