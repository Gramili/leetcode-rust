//! Vraćanje unazad: biraj brojeve unapred i stani kad broj ne staje.
//! Vreme O(h · D), dodatna memorija O(h).

pub fn combination_sum(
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
            chosen.push(x);
            // Od i, a ne od 0: raniji brojevi se više ne biraju, pa svaka
            // kombinacija nastane samo jednim redom. Isti broj sme opet.
            extend(&rest[i..], left - x, chosen, found);
            chosen.pop();
        }
    }

    candidates.sort_unstable();
    let mut found = Vec::new();
    extend(&candidates, target, &mut Vec::new(), &mut found);
    found
}
