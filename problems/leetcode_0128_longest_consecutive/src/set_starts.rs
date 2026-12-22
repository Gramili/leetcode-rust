//! Skup vrednosti; niz se broji samo od broja čiji prethodnik ne postoji.
//! Vreme O(n) u proseku, dodatna memorija O(n).

use std::collections::HashSet;

pub fn longest_consecutive(nums: Vec<i32>) -> i32 {
    // Skup odgovara na pitanje „ima li broja x“ za stalno vreme, a
    // ponovljene vrednosti nestaju same.
    let present: HashSet<i32> = nums.into_iter().collect();
    let mut best = 0;
    // Ide se kroz skup, ne kroz ulaz: u ulazu isti početak može da se
    // javi hiljadu puta, i svaki put bi se ceo niz brojao iznova.
    for &x in &present {
        // Postoji manji sused, pa x nije početak; niz će se brojati
        // od svog prvog broja.
        if present.contains(&(x - 1)) {
            continue;
        }
        let mut len = 1;
        while present.contains(&(x + len)) {
            len += 1;
        }
        best = best.max(len);
    }
    best
}
