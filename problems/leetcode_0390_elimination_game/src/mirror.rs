//! Rekurzija sa ogledalom: posle prvog prolaza ostaje ista igra, obrnuta.

/// Ostaju 2, 4, 6..., dakle upola manji spisak, a kreće se zdesna.
pub fn last_remaining(n: i32) -> i32 {
    /// Ko ostaje od 1, 2, ..., n kad prvi prolaz ide sleva.
    fn survivor(n: i32) -> i32 {
        if n == 1 {
            return 1;
        }
        // koliko brojeva preživi prvi prolaz
        let half = n / 2;
        // igra koja kreće zdesna je ona sleva, viđena u ogledalu
        2 * (half + 1 - survivor(half))
    }
    survivor(n)
}
