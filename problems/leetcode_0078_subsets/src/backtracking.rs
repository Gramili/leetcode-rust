//! Vraćanje unazad: svaki poziv je jedan podskup, a petlja ga proširuje.
//! Vreme O(n · 2ⁿ), dodatna memorija O(n).

pub fn subsets(nums: Vec<i32>) -> Vec<Vec<i32>> {
    /// Beleži `chosen` i sve što nastaje dodavanjem brojeva iz `rest`.
    fn extend(
        // Brojevi desno od poslednjeg izabranog.
        rest: &[i32],
        chosen: &mut Vec<i32>,
        found: &mut Vec<Vec<i32>>,
    ) {
        // Svaki čvor stabla poziva je ispravan podskup, i prazan, pa se
        // beleži odmah, a ne tek na dnu. Ide kopija, jer se `chosen` menja.
        found.push(chosen.clone());

        for (i, &x) in rest.iter().enumerate() {
            chosen.push(x);
            // Dalje se bira samo desno od x. Zato isti podskup ne može da
            // nastane još jednom, u drugom redosledu.
            extend(&rest[i + 1..], chosen, found);
            // Skini x, da na isto mesto može da dođe sledeći broj.
            chosen.pop();
        }
    }

    // Podskupova je tačno 2ⁿ, pa se mesto zauzima jednom, unapred.
    let mut found = Vec::with_capacity(1 << nums.len());
    let mut chosen = Vec::with_capacity(nums.len());
    extend(&nums, &mut chosen, &mut found);
    found
}
