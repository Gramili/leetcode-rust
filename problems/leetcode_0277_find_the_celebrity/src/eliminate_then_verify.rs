//! Eliminacija kandidata: svako pitanje izbaci jednu osobu, a poslednja
//! preostala se na kraju proveri. Ovo je izabrano rešenje.

/// Najviše 3(n − 1) poziva, bez dodatne memorije.
pub fn find_celebrity(n: i32, knows: impl Fn(i32, i32) -> bool) -> i32 {
    let mut candidate = 0;
    for other in 1..n {
        // Zna nekoga: ispada kandidat. Ne zna ga: ispada taj drugi,
        // jer slavnu osobu znaju svi. U oba slučaja jedan manje.
        if knows(candidate, other) {
            candidate = other;
        }
    }

    // Preživeo je jedini koji može da bude slavan, ali ne mora da jeste.
    let confirmed = (0..n).filter(|&other| other != candidate).all(|other| {
        // Za sve posle kandidata je prvi prolaz već čuo odgovor „ne“.
        let stranger = other > candidate || !knows(candidate, other);
        stranger && knows(other, candidate)
    });
    if confirmed { candidate } else { -1 }
}
