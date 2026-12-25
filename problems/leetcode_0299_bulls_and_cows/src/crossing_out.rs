//! Precrtavanje: svaka cifra pokušaja traži svoj neiskorišćen par.
//! Vreme O(n²), dodatna memorija O(1), za brojeve od n cifara.

pub fn get_hint(secret: String, guess: String) -> String {
    let mut secret = secret.into_bytes();
    let mut guess = guess.into_bytes();
    let (mut bulls, mut cows) = (0, 0);
    // Pogođena mesta prvo, inače bi njihovu cifru uzeo neko drugi.
    for (hidden, tried) in secret.iter_mut().zip(&mut guess) {
        if hidden == tried {
            bulls += 1;
            // Dve različite oznake, da se precrtani ne bi uparili.
            (*hidden, *tried) = (b'x', b'y');
        }
    }
    for tried in guess {
        if let Some(at) = secret.iter().position(|&hidden| hidden == tried) {
            cows += 1;
            secret[at] = b'x'; // ova cifra je potrošena
        }
    }
    format!("{bulls}A{cows}B")
}
