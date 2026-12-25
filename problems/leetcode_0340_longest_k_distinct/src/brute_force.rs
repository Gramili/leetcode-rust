//! Gruba sila: iz svakog početka idi udesno dok ne naiđe znak viška.

pub fn length_of_longest_substring_k_distinct(s: String, k: i32) -> i32 {
    let bytes = s.as_bytes();
    let mut best = 0;
    for start in 0..bytes.len() {
        // Za svaki početak nova, prazna tabela viđenih znakova.
        let mut seen = [false; 256];
        let mut distinct = 0;
        let mut len = 0;
        for &byte in &bytes[start..] {
            let slot = &mut seen[usize::from(byte)];
            if !*slot {
                // Nov znak, a svih k mesta je zauzeto: ovde je kraj.
                if distinct == k {
                    break;
                }
                *slot = true;
                distinct += 1;
            }
            len += 1;
        }
        best = best.max(len);
    }
    best
}
