//! Vraćanje unazad: pre ulaska u granu se pita da li ostatak može da se
//! dostigne.

/// Cifre se biraju rastuće, pa svaki izbor nastaje tačno jednom.
pub fn combination_sum3(k: i32, n: i32) -> Vec<Vec<i32>> {
    /// Dopuni `chosen` sa još `need` cifara, od `from` naviše, zbira `left`.
    fn extend(
        from: i32,
        need: i32,
        left: i32,
        chosen: &mut Vec<i32>, // dosadašnje cifre
        found: &mut Vec<Vec<i32>>,
    ) {
        if need == 0 {
            found.push(chosen.clone()); // zbir je već proveren pre ulaska
            return;
        }
        // posle ove cifre ostaje da se izabere još toliko
        let after = need - 1;
        // najveći mogući ostatak: 9 + 8 + ..., ukupno `after` cifara
        let most = after * (19 - after) / 2;
        for digit in from..=9 {
            let rest = left - digit;
            // najmanji mogući ostatak: prvih `after` cifara posle ove
            let least = after * (2 * digit + after + 1) / 2;
            if rest < least {
                break; // previše; sa većom cifrom je još gore
            }
            if rest > most {
                continue; // premalo; veća cifra još može da pomogne
            }
            chosen.push(digit);
            extend(digit + 1, after, rest, chosen, found);
            chosen.pop();
        }
    }
    let mut found = Vec::new();
    extend(1, k, n, &mut Vec::with_capacity(k as usize), &mut found);
    found
}
