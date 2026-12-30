//! Pretraga u širinu; susedi se traže poređenjem sa celim spiskom.
//! Vreme O(m · n²), memorija O(n), gde je m dužina gena.

use std::collections::VecDeque;

pub fn min_mutation(start_gene: String, end_gene: String, bank: Vec<String>) -> i32 {
    // Da li se dva gena razlikuju na tačno jednom mestu.
    fn one_apart(a: &str, b: &str) -> bool {
        let pairs = a.bytes().zip(b.bytes());
        pairs.filter(|(x, y)| x != y).count() == 1
    }

    // Bez ijedne izmene se već stiglo, i spisak se ne gleda.
    if start_gene == end_gene {
        return 0;
    }
    // Geni iz spiska do kojih se još nije stiglo.
    let mut left: Vec<&str> = bank.iter().map(String::as_str).collect();
    // U redu su parovi (gen, broj izmena do njega).
    let mut queue = VecDeque::from([(start_gene.as_str(), 0)]);
    while let Some((gene, steps)) = queue.pop_front() {
        let mut i = 0;
        while i < left.len() {
            if !one_apart(gene, left[i]) {
                i += 1;
                continue;
            }
            // Na mesto i dolazi poslednji iz spiska, još neproveren,
            // pa se i ovde ne povećava.
            let next = left.swap_remove(i);
            if next == end_gene {
                return steps + 1;
            }
            queue.push_back((next, steps + 1));
        }
    }
    // Red je prazan: cilja nema u spisku, ili do njega nema puta.
    -1
}
