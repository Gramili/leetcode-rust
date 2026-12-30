//! Jedan prozor koji se nikad ne skuplja, i rekord koji se ne spušta.

pub fn character_replacement(s: String, k: i32) -> i32 {
    let bytes = s.as_bytes();
    let k = k as usize;
    // Koliko kog slova ima u prozoru.
    let mut counts = [0; 26];
    // Najviše primeraka jednog slova u bilo kom prozoru do sada, a ne
    // nužno u ovom.
    let mut most = 0;
    let mut left = 0;
    for (right, &byte) in bytes.iter().enumerate() {
        let slot = &mut counts[usize::from(byte - b'A')];
        *slot += 1;
        most = most.max(*slot);
        // Predug je: izlazi tačno jedno slovo, i prozor se samo pomeri.
        // Rekord se ne ispravlja, jer kraći prozor ionako ne treba.
        if right + 1 - left > most + k {
            counts[usize::from(bytes[left] - b'A')] -= 1;
            left += 1;
        }
    }
    // Dužina nikad nije opala, pa je poslednja ujedno i najveća.
    (bytes.len() - left) as i32
}
