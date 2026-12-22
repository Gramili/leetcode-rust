//! Preko teksta: zapiši cifre i poredi ih sa oba kraja ka sredini.
//! Vreme O(log n), dodatna memorija O(log n): n je vrednost broja x,
//! pa je log n broj njegovih cifara.

pub fn is_palindrome(x: i32) -> bool {
    // Zapis broja sadrži samo cifre i možda minus, sve po jedan bajt,
    // pa bajtovi daju pristup po indeksu.
    let text = x.to_string();
    let digits = text.as_bytes();

    // Zapis broja nikad nije prazan, pa oduzimanje jedinice ne može
    // da prekorači.
    let (mut l, mut r) = (0, digits.len() - 1);

    // Kad se pokazivači sretnu ili mimoiđu, svi parovi su provereni.
    while l < r {
        // Jedan različit par je dovoljan. Negativan broj ovde pada
        // odmah, jer na početku stoji minus, a na kraju cifra.
        if digits[l] != digits[r] {
            return false;
        }
        l += 1;
        r -= 1;
    }
    true
}
