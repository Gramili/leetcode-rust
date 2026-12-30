//! Strane, pa polovine: nađi sve moguće strane, i spoji po dve bez
//! zajedničkih štapića. Vreme O(2ⁿ + s²), s je broj mogućih strana.

/// Da li od svih štapića može da se složi kvadrat, bez lomljenja.
pub fn makesquare(matchsticks: Vec<i32>) -> bool {
    let total: i32 = matchsticks.iter().sum();
    if total % 4 != 0 {
        return false;
    }
    let side = total / 4;
    let all = (1_usize << matchsticks.len()) - 1;
    let mut sums = vec![0; all + 1];
    // half[set]: skup može da se podeli na dve cele strane
    let mut half = vec![false; all + 1];
    let mut sides: Vec<usize> = Vec::new();
    for set in 1..=all {
        // isti skup bez najnižeg štapića je manji broj, pa je već sabran
        let low = set.trailing_zeros() as usize;
        sums[set] = sums[set & (set - 1)] + matchsticks[low];
        if sums[set] != side {
            continue;
        }
        for &other in &sides {
            // zajednički štapić ne može da bude na dve strane
            if other & set != 0 {
                continue;
            }
            let two = other | set;
            half[two] = true;
            // ostatak je druga polovina, ako je već nađena
            if half[all ^ two] {
                return true;
            }
        }
        sides.push(set);
    }
    false
}
