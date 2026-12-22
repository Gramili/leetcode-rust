//! Udvostručavanje: ponovljen broj proširuje samo najnovije podskupove.
//! Vreme O(n · K), dodatna memorija O(1), gde je K broj podskupova.

pub fn subsets_with_dup(mut nums: Vec<i32>) -> Vec<Vec<i32>> {
    // Posle uređenja jednaki brojevi stoje jedan do drugog.
    nums.sort_unstable();

    // Bez ijednog broja postoji jedan podskup: prazan.
    let mut found: Vec<Vec<i32>> = vec![Vec::new()];
    // Odavde počinju podskupovi nastali u prethodnom krugu.
    let mut newest = 0;

    for (i, &x) in nums.iter().enumerate() {
        // Nov broj proširuje sve. Ponovljen samo najnovije: stariji su sa
        // njim već prošireni u prethodnom krugu, jer je tada bio isti.
        let repeated = i > 0 && x == nums[i - 1];
        let from = if repeated { newest } else { 0 };
        newest = found.len();

        // Granica je dužina pre petlje. Spisak u njoj raste, a ono što je
        // upravo dodato ne sme odmah da se proširuje.
        for j in from..newest {
            let old = &found[j];
            // Kopija sa jednim mestom viška, da push ne bi tražio veći
            // blok memorije.
            let mut longer = Vec::with_capacity(old.len() + 1);
            longer.extend_from_slice(old);
            longer.push(x);
            found.push(longer);
        }
    }
    found
}
