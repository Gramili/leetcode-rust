//! Formula za svako polje: broj na mestu k u redu n je C(n, k).
//! Vreme O(n³), memorija O(1), ne računajući sam odgovor.

pub fn generate(num_rows: i32) -> Vec<Vec<i32>> {
    /// C(n, k), broj načina da se od n stvari izabere k.
    fn choose(n: i32, k: i32) -> i32 {
        // C(n, k) = C(n, n - k), pa se bira kraći račun.
        let k = k.min(n - k);
        // Posle kruga i vrednost je C(n - k + i, i), dakle ceo broj. Zato
        // deljenje nema ostatka, ali samo ako dolazi posle množenja.
        (1..=k).fold(1, |value, i| value * (n - k + i) / i)
    }

    // Nijedan broj ne zavisi od drugog, pa bi mogli bilo kojim redom.
    (0..num_rows)
        .map(|n| (0..=n).map(|k| choose(n, k)).collect())
        .collect()
}
