//! Vraćanje unazad: na isto mesto se ista vrednost ne stavlja dvaput.
//! Vreme O(n · K), dodatna memorija O(n), gde je K broj podskupova.

pub fn subsets_with_dup(mut nums: Vec<i32>) -> Vec<Vec<i32>> {
    /// Beleži `chosen` i sve što nastaje dodavanjem brojeva iz `rest`.
    fn extend(
        // Brojevi desno od poslednjeg izabranog.
        rest: &[i32],
        chosen: &mut Vec<i32>,
        found: &mut Vec<Vec<i32>>,
    ) {
        // Svaki čvor stabla poziva je ispravan podskup, i prazan.
        found.push(chosen.clone());

        for (i, &x) in rest.iter().enumerate() {
            // Isti broj je na ovom mestu već isproban. Bitno je i > 0:
            // prvi ponuđeni sme da bude jednak onom koji je već izabran,
            // jer tako nastaju podskupovi sa dva ista broja.
            if i > 0 && x == rest[i - 1] {
                continue;
            }
            chosen.push(x);
            extend(&rest[i + 1..], chosen, found);
            chosen.pop();
        }
    }

    // Posle uređenja jednaki brojevi stoje jedan do drugog.
    nums.sort_unstable();
    let mut found = Vec::new();
    let mut chosen = Vec::with_capacity(nums.len());
    extend(&nums, &mut chosen, &mut found);
    found
}
