//! Lenji niz sa dva kraja: isti filter se čita spreda i otpozadi.
//! Vreme O(n), dodatna memorija O(1).

pub fn is_palindrome(s: String) -> bool {
    // Ništa se još ne čita: ovo je samo opis niza od očišćenih znakova.
    let letters = s
        .bytes()
        .filter(u8::is_ascii_alphanumeric)
        .map(|byte| byte.to_ascii_lowercase());
    // Jedna kopija opisa ide spreda, druga otpozadi. Filter se zato
    // primenjuje dvaput, a poredi se celom dužinom, ne do sredine.
    letters.clone().eq(letters.rev())
}
