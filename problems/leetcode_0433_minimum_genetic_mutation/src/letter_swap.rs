//! Pretraga u širinu; prave se sve izmene i proverava se koje su u skupu.
//! Vreme O(m² · n) u proseku, memorija O(n), gde je m dužina gena.

use std::collections::{HashSet, VecDeque};

pub fn min_mutation(start_gene: String, end_gene: String, bank: Vec<String>) -> i32 {
    if start_gene == end_gene {
        return 0;
    }
    let goal = end_gene.as_bytes();
    // Skup drži poglede na bajtove iz spiska; slova se ne kopiraju.
    let mut unseen: HashSet<&[u8]> = bank.iter().map(|g| g.as_bytes()).collect();
    if !unseen.contains(goal) {
        return -1; // u cilj ne sme da se pređe, pa pretraga ne treba
    }
    let mut queue = VecDeque::from([(start_gene.as_bytes(), 0)]);
    while let Some((gene, steps)) = queue.pop_front() {
        // Radna kopija: na njoj se slovo menja, pa vraća.
        let mut candidate = gene.to_vec();
        for i in 0..gene.len() {
            for letter in *b"ACGT" {
                candidate[i] = letter;
                // take nađe gen i odmah ga izbaci, pa ne ulazi dvaput.
                let Some(next) = unseen.take(&candidate[..]) else {
                    continue;
                };
                if next == goal {
                    return steps + 1;
                }
                queue.push_back((next, steps + 1));
            }
            candidate[i] = gene[i];
        }
    }
    -1
}
