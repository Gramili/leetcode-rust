//! Isto isprobavanje, ali se ishod svakog skupa potrošenih brojeva pamti.
//! Vreme O(n · 2ⁿ), memorija O(2ⁿ).

/// Da li prvi igrač sigurno prvi stiže do zadatog zbira.
pub fn can_i_win(max_choosable_integer: i32, desired_total: i32) -> bool {
    const WIN: u8 = 1;
    const LOSS: u8 = 2;

    /// `known[used]` je 0 dok ishod nije poznat. Koliko još nedostaje ne
    /// ulazi u ključ: to je cilj manje zbir potrošenih, a njih daje `used`.
    fn wins(n: i32, used: usize, left: i32, known: &mut [u8]) -> bool {
        if known[used] != 0 {
            return known[used] == WIN;
        }
        let mut answer = false;
        // od najvećeg: ako ijedan broj završava partiju, prvi to pokaže
        for i in (0..n).rev() {
            if used >> i & 1 == 1 {
                continue; // svaki broj sme samo jednom
            }
            let pick = i + 1;
            if pick >= left || !wins(n, used | 1 << i, left - pick, known) {
                answer = true;
                break;
            }
        }
        known[used] = if answer { WIN } else { LOSS };
        answer
    }

    let n = max_choosable_integer;
    if desired_total <= 0 {
        return true; // po dogovoru sa LeetCode-a: cilj je već ispunjen
    }
    if n * (n + 1) / 2 < desired_total {
        return false; // ni svi brojevi zajedno ne stižu do cilja
    }
    // jedan bajt za svaki od 2ⁿ skupova
    let mut known = vec![0; 1 << n];
    wins(n, 0, desired_total, &mut known)
}
