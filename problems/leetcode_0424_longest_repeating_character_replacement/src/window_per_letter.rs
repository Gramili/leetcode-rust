//! Klizni prozor za svako slovo posebno: smeta sve što nije to slovo.

pub fn character_replacement(s: String, k: i32) -> i32 {
    let bytes = s.as_bytes();
    let k = k as usize;
    let mut best = 0;
    for letter in b'A'..=b'Z' {
        // Slovo kog nema ne može da bude bolje od nekog kog ima.
        if !bytes.contains(&letter) {
            continue;
        }
        // Koliko u prozoru ima drugih slova; svako traži izmenu.
        let mut others = 0;
        let mut left = 0;
        for (right, &byte) in bytes.iter().enumerate() {
            others += usize::from(byte != letter);
            // Previše izmena: levi kraj ide dok jedno drugo slovo
            // ne ispadne.
            while others > k {
                others -= usize::from(bytes[left] != letter);
                left += 1;
            }
            best = best.max(right + 1 - left);
        }
    }
    best as i32
}
