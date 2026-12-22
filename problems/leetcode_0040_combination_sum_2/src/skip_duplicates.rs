//! Vraćanje unazad: jednak broj se na istom mestu ne proba dvaput.
//! Vreme O(n · D), dodatna memorija O(h).

pub fn combination_sum2(
    // Niz je naš: sme da se sortira na mestu.
    mut candidates: Vec<i32>,
    target: i32,
) -> Vec<Vec<i32>> {
    /// Dopunjava chosen do zbira brojevima iz rest, na sve načine.
    fn extend(
        rest: &[i32],
        left: i32, // koliko još nedostaje do zbira
        chosen: &mut Vec<i32>,
        found: &mut Vec<Vec<i32>>,
    ) {
        if left == 0 {
            found.push(chosen.clone());
            return;
        }
        for (i, &x) in rest.iter().enumerate() {
            // Brojevi rastu: ako ovaj ne staje, ne staje nijedan posle.
            if x > left {
                break;
            }
            // Ista vrednost na istom mestu bi dala iste kombinacije.
            if i > 0 && x == rest[i - 1] {
                continue;
            }
            chosen.push(x);
            // Od i + 1: svaki primerak sme da se uzme samo jednom.
            extend(&rest[i + 1..], left - x, chosen, found);
            chosen.pop();
        }
    }

    candidates.sort_unstable();
    let mut found = Vec::new();
    extend(&candidates, target, &mut Vec::new(), &mut found);
    found
}
