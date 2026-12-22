//! Stepenovanje matrice: od stepenika k odmah na stepenik 2k.
//! Vreme O(log n), dodatna memorija O(1).

pub fn climb_stairs(n: i32) -> i32 {
    // Matrica [[1, 1], [1, 0]] na k-ti stepen ima u sebi Fibonačijeve
    // brojeve [[F(k+1), F(k)], [F(k), F(k-1)]]. Treći se dobija iz prva
    // dva, pa je za ceo stepen matrice dovoljno pamtiti low i high.
    let (mut low, mut high) = (0, 1); // F(0) i F(1)

    // Bitovi broja n od najvišeg. Posle svakog kruga je k broj koji čine
    // do tada pročitani bitovi.
    for place in (0..=n.ilog2()).rev() {
        // Kvadrat matrice: k postaje 2k.
        let double = low * (2 * high - low);
        let double_next = low * low + high * high;

        (low, high) = if n >> place & 1 == 1 {
            // Još jedno množenje polaznom matricom: 2k postaje 2k + 1.
            (double_next, double + double_next)
        } else {
            (double, double_next)
        };
    }

    // Broj načina za n stepenika je F(n + 1).
    high
}
