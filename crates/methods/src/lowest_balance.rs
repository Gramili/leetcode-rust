//! Stanje koje se menja prilivima i odlivima (novac, zalihe, bafer): gde
//! je najniže, koliko treba na početku, i odakle krenuti kroz ciklus.

/// Najniže stanje kad se kreće od nule, i posle koliko promena je dostignuto
/// (0 znači pre prve promene). Zbir je i64 i sabira se redom. O(n), bez
/// memorije. Kod jednakih minimuma vraća prvi.
pub fn lowest_point(changes: &[i64]) -> (i64, usize) {
    let (mut balance, mut lowest, mut at) = (0_i64, 0_i64, 0);
    for (i, &change) in changes.iter().enumerate() {
        balance += change;
        if balance < lowest {
            (lowest, at) = (balance, i + 1);
        }
    }
    (lowest, at)
}

/// Koliko mora da bude na početku da stanje nikad ne padne ispod nule.
pub fn needed_at_start(changes: &[i64]) -> i64 {
    -lowest_point(changes).0
}

/// Ciklus (kružna ruta, nedeljni raspored): od kog mesta krenuti, sa nulom,
/// da stanje nikad ne padne ispod nule (zadatak 134). `None` ako je ukupni
/// zbir negativan, jer tada ne postoji takvo mesto. Odgovor je mesto odmah
/// posle najnižeg stanja: odatle je svaki deo puta do kraja kruga iznad
/// tog minimuma.
pub fn cycle_start(changes: &[i64]) -> Option<usize> {
    // Jedan prolaz: ukupni zbir i najniže stanje zajedno.
    let (mut balance, mut lowest, mut at) = (0_i64, 0_i64, 0);
    for (i, &change) in changes.iter().enumerate() {
        balance += change;
        if balance < lowest {
            (lowest, at) = (balance, i + 1);
        }
    }
    (balance >= 0).then(|| at % changes.len().max(1))
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Prost oblik: probaj svako mesto.
    fn every_start(changes: &[i64]) -> Option<usize> {
        let n = changes.len();
        (0..n).find(|&s| {
            let mut balance = 0;
            (0..n).all(|k| {
                balance += changes[(s + k) % n];
                balance >= 0
            })
        })
    }

    #[test]
    fn finds_lowest() {
        assert_eq!(lowest_point(&[5, -7, 3, -4, 10]), (-3, 4));
        assert_eq!(lowest_point(&[1, 2]), (0, 0));
        assert_eq!(needed_at_start(&[5, -7, 3, -4, 10]), 3);
        assert_eq!(needed_at_start(&[]), 0);
        // Gas Station: gas - cost po stanici.
        assert_eq!(cycle_start(&[-2, -2, -2, 3, 3]), Some(3));
        assert_eq!(cycle_start(&[-1, -1, 1]), None);
    }

    #[test]
    fn cycle_agrees_with_every_start() {
        let mut seed = 0x9E37_79B9_7F4A_7C15_u64;
        for len in 1..60 {
            let changes: Vec<i64> = (0..len)
                .map(|_| {
                    seed ^= seed << 13;
                    seed ^= seed >> 7;
                    seed ^= seed << 17;
                    (seed % 21) as i64 - 10
                })
                .collect();
            let want = every_start(&changes);
            match cycle_start(&changes) {
                // Mesto ne mora da bude prvo ispravno, ali mora da radi.
                Some(s) => assert!(
                    want.is_some() && {
                        let mut b = 0;
                        (0..len).all(|k| {
                            b += changes[(s + k) % len];
                            b >= 0
                        })
                    }
                ),
                None => assert_eq!(want, None),
            }
        }
    }
}
