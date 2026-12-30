//! Obrtanje: kreni od 1, 2, …, n i obrni svaku deonicu slova D.

pub fn find_permutation(s: String) -> Vec<i32> {
    let signs = s.as_bytes();
    let mut nums: Vec<i32> = (1..=signs.len() as i32 + 1).collect();
    let mut i = 0;
    while i < signs.len() {
        if signs[i] == b'I' {
            // Rast već postoji, jer je niz na početku rastući.
            i += 1;
            continue;
        }
        let start = i;
        while i < signs.len() && signs[i] == b'D' {
            i += 1;
        }
        // Slova D od start do i - 1 vezuju brojeve od start do i.
        nums[start..=i].reverse();
    }
    nums
}
