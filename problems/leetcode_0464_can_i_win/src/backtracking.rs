//! Isprobava sve partije redom, bez pamćenja. Vreme O(n!), dubina O(n).

/// Da li prvi igrač sigurno prvi stiže do zadatog zbira.
pub fn can_i_win(max_choosable_integer: i32, desired_total: i32) -> bool {
    /// Da li pobeđuje onaj ko je sada na potezu. Bit i u `used` kaže da je
    /// broj i + 1 potrošen, a `left` je koliko još nedostaje do cilja.
    fn wins(n: i32, used: u32, left: i32) -> bool {
        for i in 0..n {
            if used >> i & 1 == 1 {
                continue; // svaki broj sme samo jednom
            }
            let pick = i + 1;
            // cilj je dostignut ovim potezom, ili protivnik posle njega gubi
            if pick >= left || !wins(n, used | 1 << i, left - pick) {
                return true;
            }
        }
        // svaki slobodan broj vodi u protivnikovu pobedu
        false
    }

    let n = max_choosable_integer;
    if desired_total <= 0 {
        return true; // po dogovoru sa LeetCode-a: cilj je već ispunjen
    }
    if n * (n + 1) / 2 < desired_total {
        return false; // ni svi brojevi zajedno ne stižu do cilja
    }
    wins(n, 0, desired_total)
}
