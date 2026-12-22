//! Dostižni zbirovi: unapred izračunaj dokle može da se stigne, pa kreni
//! samo granama koje sigurno uspevaju.
//! Vreme O(n · h · K), dodatna memorija O(n + h).

pub fn combination_sum(candidates: Vec<i32>, target: i32) -> Vec<Vec<i32>> {
    /// Dopunjava chosen do zbira, ali samo granama koje uspevaju.
    fn extend(
        rest: &[i32],
        reach: &[u64], // reach[i] važi za brojeve rest[i..]
        left: i32,     // koliko još nedostaje do zbira
        chosen: &mut Vec<i32>,
        found: &mut Vec<Vec<i32>>,
    ) {
        if left == 0 {
            found.push(chosen.clone());
            return;
        }
        for (i, &x) in rest.iter().enumerate() {
            // Ni ovaj ni brojevi posle njega ne mogu da slože ostatak.
            if (reach[i] >> left) & 1 == 0 {
                break;
            }
            // Uzmi x samo ako ostatak posle njega može da se složi.
            if x <= left && (reach[i] >> (left - x)) & 1 == 1 {
                chosen.push(x);
                extend(&rest[i..], &reach[i..], left - x, chosen, found);
                chosen.pop();
            }
        }
    }

    // Bit s u reach[i] je 1 ako brojevi od i do kraja mogu da slože zbir s.
    // Zbir je najviše 40, pa svi staju u jedan u64. Bez brojeva: samo nula.
    let mut reach = vec![1_u64; candidates.len() + 1];
    for (i, &x) in candidates.iter().enumerate().rev() {
        let mut sums = reach[i + 1];
        // Pomeranje za x dodaje jedan primerak svim zbirovima odjednom.
        // Pomeranje za 2x zatim dozvoli do tri, za 4x do sedam...
        let mut step = x;
        while step <= target {
            sums |= sums << step;
            step *= 2;
        }
        reach[i] = sums;
    }

    let mut found = Vec::new();
    extend(&candidates, &reach, target, &mut Vec::new(), &mut found);
    found
}
