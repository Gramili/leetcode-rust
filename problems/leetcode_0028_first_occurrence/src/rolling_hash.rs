//! Kotrljajući heš (Rabin-Karp): poredi brojeve umesto tekstova.
//! Vreme u proseku O(m + n), dodatna memorija O(1).

pub fn str_str(haystack: String, needle: String) -> i32 {
    const BASE: u64 = 31;
    // Prost broj. Proizvod dva ostatka staje u u64.
    const MOD: u64 = 1_000_000_007;

    let (text, word) = (haystack.as_bytes(), needle.as_bytes());
    let m = word.len();
    if m > text.len() {
        return -1;
    }

    // Slova su cifre broja u osnovi BASE, a pamti se ostatak pri deljenju.
    let add = |hash: u64, byte: &u8| (hash * BASE + u64::from(*byte)) % MOD;
    let target = word.iter().fold(0, add);
    let mut hash = text[..m].iter().fold(0, add);

    // Koliko vredi prvo slovo prozora: BASE na stepen m - 1.
    let top = (1..m).fold(1, |power, _| power * BASE % MOD);

    for start in 0..=text.len() - m {
        // Isti heš je samo nagoveštaj, pa se pogodak potvrđuje slovima.
        if hash == target && &text[start..start + m] == word {
            return start as i32;
        }
        if let Some(next) = text.get(start + m) {
            // Dodato MOD čuva razliku od odlaska ispod nule.
            let without = hash + MOD - u64::from(text[start]) * top % MOD;
            hash = add(without % MOD, next);
        }
    }
    -1
}
