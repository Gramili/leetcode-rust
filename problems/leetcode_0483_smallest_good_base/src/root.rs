//! Za svaku dužinu zapisa postoji samo jedna moguća osnova: ceo deo korena.

/// Koren daje kandidata, a sabiranje celih brojeva proveri da li je tačan.
pub fn smallest_good_base(n: String) -> String {
    let n: u64 = n.parse().unwrap();
    let log = (n as f64).ln();
    // više cifara znači manja osnova, zato od najduže dužine
    for power in (2..=n.ilog2()).rev() {
        // koren preko logaritma; kad dobra osnova postoji, koren je daleko
        // od celog broja, pa greška tipa f64 ne može da je promeni
        let base = (log / f64::from(power)).exp() as u64;
        // 1, pa 11, pa 111 u toj osnovi; zbir je ispod 2n i staje u u64
        let ones = (0..power).fold(1, |sum, _| sum * base + 1);
        if ones == n {
            return base.to_string();
        }
    }
    // dve jedinice: osnova n - 1 uvek važi
    (n - 1).to_string()
}
