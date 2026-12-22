//! Dva broja: koliko rasporeda se završava parom iste boje, a koliko ne.

/// Jedan prolaz kroz ogradu, bez ikakvog niza.
pub fn num_ways(n: i32, k: i32) -> i32 {
    // Prvi stub nema prethodnog, pa ne može da bude isti kao on.
    let (mut same, mut differs) = (0, k);
    for _ in 1..n {
        // Ista boja sme samo iza stuba koji se razlikovao od svog
        // prethodnog. Druga boja sme uvek, i njih je k - 1.
        // Obe vrednosti nastaju iz starih, pa tek onda zamene mesta.
        (same, differs) = (differs, (same + differs) * (k - 1));
    }
    same + differs
}
