//! Očišćena kopija: samo slova i cifre, mala, pa poređenje sa obrnutom.
//! Vreme O(n), dodatna memorija O(n).

pub fn is_palindrome(s: String) -> bool {
    // Novi niz u koji ulaze samo slova i cifre, i to kao mala slova.
    // Razmaci, zarezi i ostali znakovi se odmah izostavljaju.
    let clean: Vec<u8> = s
        .bytes()
        .filter(u8::is_ascii_alphanumeric)
        .map(|byte| byte.to_ascii_lowercase())
        .collect();
    // Isti niz pročitan unapred i unazad mora da da iste bajtove.
    // eq staje na prvom paru koji se razlikuje.
    clean.iter().eq(clean.iter().rev())
}
