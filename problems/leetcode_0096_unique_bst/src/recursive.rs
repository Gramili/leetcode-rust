//! Rekurzija: izaberi koren, pa pomnoži broj levih i broj desnih stabala.
//! Vreme O(3ⁿ), dodatna memorija O(n) za pozive.

pub fn num_trees(n: i32) -> i32 {
    /// Broj stabala sa nodes čvorova. Koji su brojevi u njima, nije bitno.
    fn count(nodes: i32) -> i32 {
        // Nula brojeva daje jedno stablo, prazno. Jedan broj takođe jedno.
        if nodes <= 1 {
            return 1;
        }

        // Ako levo od korena stoji smaller brojeva, desno su svi ostali,
        // bez korena. Svako levo ide sa svakim desnim, pa se množi.
        // Različiti koreni daju različita stabla, pa se sabira.
        (0..nodes)
            .map(|smaller| count(smaller) * count(nodes - 1 - smaller))
            .sum()
    }

    count(n)
}
