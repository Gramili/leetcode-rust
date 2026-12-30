//! Dvosmerna pretraga: talasi kreću sa oba kraja, i širi se uvek manji.
//! Vreme O(m · n²), memorija O(n), gde je m dužina gena.

use std::mem;

pub fn min_mutation(start_gene: String, end_gene: String, bank: Vec<String>) -> i32 {
    fn one_apart(a: &str, b: &str) -> bool {
        let pairs = a.bytes().zip(b.bytes());
        pairs.filter(|(x, y)| x != y).count() == 1
    }

    if start_gene == end_gene {
        return 0;
    }
    let mut left: Vec<&str> = bank.iter().map(String::as_str).collect();
    // Drugi talas sme da krene samo iz gena koji postoji u spisku.
    let Some(goal) = left.iter().position(|&g| g == end_gene) else {
        return -1;
    };
    let mut back = vec![left.swap_remove(goal)];
    let mut front = vec![start_gene.as_str()];
    let mut steps = 0;
    while !front.is_empty() && !back.is_empty() {
        // Manji talas ima manje gena, pa i manje poređenja.
        if front.len() > back.len() {
            mem::swap(&mut front, &mut back);
        }
        steps += 1;
        let mut next = Vec::new();
        for gene in front {
            // Dodir dva talasa: ova izmena spaja put.
            if back.iter().any(|other| one_apart(gene, other)) {
                return steps;
            }
            let mut i = 0;
            while i < left.len() {
                if one_apart(gene, left[i]) {
                    next.push(left.swap_remove(i));
                } else {
                    i += 1;
                }
            }
        }
        front = next;
    }
    // Jedan talas je presahnuo, a da drugi nije dodirnuo.
    -1
}
