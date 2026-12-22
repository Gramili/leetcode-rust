//! Nađi poslednju cifru koja nije 9: ona raste, a sve iza nje postaje nula.
//! Vreme O(n), dodatna memorija O(1).

pub fn plus_one(mut digits: Vec<i32>) -> Vec<i32> {
    // Pretraga od kraja; rposition vraća mesto brojano od početka.
    match digits.iter().rposition(|&digit| digit != 9) {
        Some(i) => {
            // Ova cifra upije prenos, pa levo od nje sve ostaje isto.
            digits[i] += 1;
            // Iza nje su same devetke, i svaka postaje nula.
            digits[i + 1..].fill(0);
        }
        None => {
            // Same devetke: 999 + 1 = 1000. Sve cifre su nule, a ispred
            // njih je jedinica, pa je svejedno na kom kraju niz raste.
            digits.fill(0);
            digits[0] = 1;
            digits.push(0);
        }
    }
    digits
}
