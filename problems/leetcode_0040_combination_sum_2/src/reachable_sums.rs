//! Dostižni zbirovi: vraćanje unazad samo granama koje sigurno uspevaju.
//! Vreme O(n · h · K), dodatna memorija O(n + h).

pub fn combination_sum2(
    // Niz je naš: sme da se sortira na mestu.
    mut candidates: Vec<i32>,
    target: i32,
) -> Vec<Vec<i32>> {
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
            // Brojevi od ovog do kraja ne mogu da slože ostatak.
            if (reach[i] >> left) & 1 == 0 {
                break;
            }
            // Ista vrednost na istom mestu bi dala iste kombinacije.
            if i > 0 && x == rest[i - 1] {
                continue;
            }
            // Ostatak moraju da slože brojevi posle ovog. Oduzimanje je
            // bezbedno: x je najmanji preostali, pa je najviše left.
            if (reach[i + 1] >> (left - x)) & 1 == 1 {
                chosen.push(x);
                let (after, reach) = (&rest[i + 1..], &reach[i + 1..]);
                extend(after, reach, left - x, chosen, found);
                chosen.pop();
            }
        }
    }

    candidates.sort_unstable();

    // Bit s u reach[i] je 1 ako brojevi od i do kraja mogu da slože zbir s.
    // Zbir je najviše 30, pa svi staju u jedan u64. Bez brojeva: samo nula.
    let mut reach = vec![1_u64; candidates.len() + 1];
    for (i, &x) in candidates.iter().enumerate().rev() {
        // Bez x ostaju isti zbirovi, a sa x su svi za x veći.
        reach[i] = reach[i + 1] | (reach[i + 1] << x);
    }

    let mut found = Vec::new();
    extend(&candidates, &reach, target, &mut Vec::new(), &mut found);
    found
}
