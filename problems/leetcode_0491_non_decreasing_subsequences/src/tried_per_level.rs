//! Vraćanje unazad: na isto mesto se ista vrednost ne stavlja dvaput.

/// Vreme O(n · K), gde je K broj različitih neopadajućih podnizova.
pub fn find_subsequences(nums: Vec<i32>) -> Vec<Vec<i32>> {
    /// Beleži `chosen` i sve što nastaje dodavanjem brojeva iz `rest`.
    fn extend(
        // brojevi desno od poslednjeg izabranog
        rest: &[i32],
        chosen: &mut Vec<i32>,
        found: &mut Vec<Vec<i32>>,
    ) {
        if chosen.len() > 1 {
            found.push(chosen.clone());
        }
        let last = chosen.last().copied().unwrap_or(-100);

        // Vrednosti već stavljene na ovo mesto, po jedan bit za svaku.
        // Svaki poziv ima svoj skup; u dubini se kreće od praznog.
        let mut tried = [0_u64; 4];
        for (i, &x) in rest.iter().enumerate() {
            let at = (x + 100) as usize;
            let (word, bit) = (at / 64, 1 << (at % 64));
            // manji bi pokvario red, a isti je ovde već proban
            if x < last || tried[word] & bit != 0 {
                continue;
            }
            tried[word] |= bit;
            chosen.push(x);
            extend(&rest[i + 1..], chosen, found);
            chosen.pop();
        }
    }

    let mut found = Vec::new();
    let mut chosen = Vec::with_capacity(nums.len());
    extend(&nums, &mut chosen, &mut found);
    found
}
