//! Deljenje sa 16: ostaci su cifre, od poslednje ka prvoj.

pub fn to_hex(num: i32) -> String {
    const DIGITS: [u8; 16] = *b"0123456789abcdef";

    // Isti bitovi, pročitani kao broj bez znaka: -1 postaje 2^32 - 1.
    let mut rest = num as u32;
    let mut text = Vec::with_capacity(8);
    loop {
        // Ostatak je poslednja cifra, a količnik je broj bez nje.
        text.push(DIGITS[(rest % 16) as usize]);
        rest /= 16;
        // Provera je na kraju, pa i nula dobije svoju jednu cifru.
        if rest == 0 {
            break;
        }
    }
    text.reverse();
    String::from_utf8(text).expect("samo cifre i slova a-f")
}
