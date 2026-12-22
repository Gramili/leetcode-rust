//! Gruba sila: iz svakog početka idi udesno dok ne naiđe treći znak.

pub fn length_of_longest_substring_two_distinct(s: String) -> i32 {
    let bytes = s.as_bytes();
    let mut best = 0;
    for start in 0..bytes.len() {
        // Za svaki početak nova, prazna tabela viđenih znakova.
        let mut seen = [false; 128];
        let mut distinct = 0;
        let mut len = 0usize;
        for &byte in &bytes[start..] {
            let slot = &mut seen[usize::from(byte)];
            if !*slot {
                // Nov znak; treći različit završava ovaj početak.
                if distinct == 2 {
                    break;
                }
                *slot = true;
                distinct += 1;
            }
            len += 1;
        }
        best = best.max(len);
    }
    best as i32
}
