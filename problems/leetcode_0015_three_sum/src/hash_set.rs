//! Za svaki prvi broj reši Two Sum pomoću heš skupa.
//! Vreme O(n²) u proseku, dodatna memorija O(n).

use std::collections::HashSet;

pub fn three_sum(nums: Vec<i32>) -> Vec<Vec<i32>> {
    // Skup rezultata: ista trojka može da se nađe na više načina.
    let mut found = HashSet::new();

    for (i, &a) in nums.iter().enumerate() {
        // Brojevi viđeni posle mesta i. Za svako i skup kreće od početka,
        // da se isto mesto u nizu ne bi upotrebilo dvaput.
        let mut seen = HashSet::new();

        for &b in &nums[i + 1..] {
            // Kad su dva broja izabrana, treći je određen.
            let need = -a - b;
            if seen.contains(&need) {
                // Niz nije sortiran, pa se uređuje sama trojka. Bez toga
                // bi skup iste brojeve u drugom redu smatrao različitim.
                let mut triple = [a, need, b];
                triple.sort_unstable();
                found.insert(triple);
            }
            // Tek sada b postaje kandidat za neki sledeći broj.
            seen.insert(b);
        }
    }

    found.into_iter().map(Vec::from).collect()
}
