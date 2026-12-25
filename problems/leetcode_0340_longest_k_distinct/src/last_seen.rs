//! Znakovi iz prozora po poslednjem viđenju; levi kraj skače.

pub fn length_of_longest_substring_k_distinct(s: String, k: i32) -> i32 {
    let k = k as usize;
    if k == 0 {
        return 0;
    }
    // Najviše k parova (znak, mesto poslednjeg viđenja). Prvi je onaj
    // koji najduže nije viđen, a poslednji je tekući znak.
    let mut recent: Vec<(u8, usize)> = Vec::with_capacity(k);
    let mut left = 0;
    let mut best = 0;
    for (right, byte) in s.bytes().enumerate() {
        let known = recent.iter().rposition(|&(kind, _)| kind == byte);
        if let Some(at) = known {
            // Znak je već u prozoru: samo prelazi na kraj reda.
            recent[at].1 = right;
            recent[at..].rotate_left(1);
        } else {
            if recent.len() == k {
                // Izlazi najdavnije viđen. Prozor počinje odmah iza
                // njegovog poslednjeg pojavljivanja.
                let (_, last) = recent.remove(0);
                left = last + 1;
            }
            recent.push((byte, right));
        }
        best = best.max(right + 1 - left);
    }
    best as i32
}
