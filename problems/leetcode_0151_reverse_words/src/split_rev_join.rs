//! Biblioteka: podeli na reči, obrni im redosled i spoji ih razmakom.
//! Vreme O(n), dodatna memorija O(n) za spisak reči i rezultat.

pub fn reverse_words(s: String) -> String {
    // Pogledi u reči, bez razmaka. Uzastopni razmaci i razmaci na
    // krajevima ne daju prazne reči.
    let words: Vec<&str> = s.split_whitespace().rev().collect();
    // Između svake dve reči ide tačno jedan razmak.
    words.join(" ")
}
