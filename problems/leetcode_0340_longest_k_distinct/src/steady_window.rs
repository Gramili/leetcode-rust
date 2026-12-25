//! Prozor koji se nikad ne skuplja: samo raste ili se pomera.

pub fn length_of_longest_substring_k_distinct(s: String, k: i32) -> i32 {
    let bytes = s.as_bytes();
    // Koliko primeraka svakog znaka je u prozoru.
    let mut counts = [0u32; 256];
    let mut distinct = 0;
    let mut left = 0;
    for &byte in bytes {
        let slot = &mut counts[usize::from(byte)];
        // Poređenje daje 0 ili 1, pa nema skoka koji se pogađa.
        distinct += i32::from(*slot == 0);
        *slot += 1;
        // Previše različitih: izlazi tačno jedan znak. Prozor se time
        // pomera, a dužina mu ostaje ista. Inače levi kraj miruje.
        if distinct > k {
            let gone = &mut counts[usize::from(bytes[left])];
            *gone -= 1;
            distinct -= i32::from(*gone == 0);
            left += 1;
        }
    }
    // Dužina nikad nije opala, pa je poslednja ujedno i najveća.
    (bytes.len() - left) as i32
}
