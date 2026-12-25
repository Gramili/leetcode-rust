//! Dve tabele: prebroj promašene cifre sa obe strane, pa saberi manji broj.
//! Vreme O(n), dodatna memorija O(1), za brojeve od n cifara.

pub fn get_hint(secret: String, guess: String) -> String {
    let (mut hidden, mut tried) = ([0_u32; 10], [0_u32; 10]);
    let mut bulls = 0;
    for (a, b) in secret.bytes().zip(guess.bytes()) {
        if a == b {
            bulls += 1; // potrošene obe, pa ne ulaze u tabele
        } else {
            hidden[usize::from(a - b'0')] += 1;
            tried[usize::from(b - b'0')] += 1;
        }
    }
    // Cifra može da se upari najviše onoliko puta koliko je ima manje.
    let pairs = hidden.iter().zip(&tried).map(|(a, b)| a.min(b));
    let cows: u32 = pairs.sum();
    format!("{bulls}A{cows}B")
}
