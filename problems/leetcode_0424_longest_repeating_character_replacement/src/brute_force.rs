//! Svi delovi: iz svakog početka idi udesno dok izmena ima dovoljno.

pub fn character_replacement(s: String, k: i32) -> i32 {
    let bytes = s.as_bytes();
    let k = k as usize;
    let mut best = 0;
    for start in 0..bytes.len() {
        // Za svaki početak se slova broje iznova.
        let mut counts = [0; 26];
        let mut most = 0;
        for (len, &byte) in (1..).zip(&bytes[start..]) {
            let slot = &mut counts[usize::from(byte - b'A')];
            *slot += 1;
            most = most.max(*slot);
            // Menja se sve osim najčešćeg slova. Kad je to previše,
            // previše je i za svaki duži deo sa istim početkom.
            if len - most > k {
                break;
            }
            best = best.max(len);
        }
    }
    best as i32
}
