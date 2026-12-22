//! Udvostručavanje: svaki nov broj duplira spisak, sa njim i bez njega.
//! Vreme O(n · 2ⁿ), dodatna memorija O(1).

pub fn subsets(nums: Vec<i32>) -> Vec<Vec<i32>> {
    // Podskupova je tačno 2ⁿ, pa se mesto zauzima jednom, unapred.
    let mut found: Vec<Vec<i32>> = Vec::with_capacity(1 << nums.len());
    // Bez ijednog broja postoji jedan podskup: prazan.
    found.push(Vec::new());

    for x in nums {
        // Dužina se čita pre petlje. Spisak u njoj raste, a proširuju se
        // samo podskupovi koji su postojali pre broja x.
        for i in 0..found.len() {
            let old = &found[i];
            // Kopija sa jednim mestom viška, da push ne bi morao odmah
            // da traži veći blok memorije.
            let mut longer = Vec::with_capacity(old.len() + 1);
            longer.extend_from_slice(old);
            longer.push(x);
            found.push(longer);
        }
    }
    found
}
