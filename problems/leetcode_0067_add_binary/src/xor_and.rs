//! Bez plusa: XOR daje zbir bez prenosa, AND daje prenose, pa sve ispočetka
//! dok prenosa ima. Vreme O(n²) u najgorem slučaju, dodatna memorija O(n).

pub fn add_binary(a: String, b: String) -> String {
    // Jedno mesto više od dužeg broja, da i poslednji prenos ima gde.
    let length = a.len().max(b.len()) + 1;

    // Cifre kao brojevi 0 i 1, poravnate udesno i dopunjene nulama sleva.
    let bits = |text: &str| {
        let mut bits = vec![0; length - text.len()];
        bits.extend(text.bytes().map(|c| c - b'0'));
        bits
    };
    let (mut sum, mut carry) = (bits(&a), bits(&b));

    // Vrednost sum + carry je sve vreme ista. Kad je carry nula, zbir je
    // gotov.
    while carry.contains(&1) {
        for i in 0..length {
            // Dve jedinice u istoj koloni daju prenos u kolonu levo. Zato
            // kolona i dobija ono što je nastalo u koloni i + 1. Ide se
            // sleva, pa su tamo još uvek stare cifre.
            let from_right = if i + 1 < length {
                sum[i + 1] & carry[i + 1]
            } else {
                0
            };
            // Ostatak zbira: jedinica samo ako su cifre različite.
            sum[i] ^= carry[i];
            carry[i] = from_right;
        }
    }

    // Dodatno mesto je možda ostalo nula, a broj ne sme da počne nulom.
    let start = sum.iter().position(|&bit| bit == 1);
    let digits = &sum[start.unwrap_or(length - 1)..];
    digits.iter().map(|&bit| char::from(b'0' + bit)).collect()
}
