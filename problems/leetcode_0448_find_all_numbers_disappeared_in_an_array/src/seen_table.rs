//! Tabela viđenih: skup bez heša, jer je broj ujedno i mesto.
//! Vreme O(n), dodatna memorija O(n).

pub fn find_disappeared_numbers(nums: Vec<i32>) -> Vec<i32> {
    // Polje 0 se ne koristi, ali zbog njega nema oduzimanja jedinice.
    let mut seen = vec![false; nums.len() + 1];
    for &x in &nums {
        seen[x as usize] = true;
    }

    // Tek kad je pročitan ceo niz, prazno polje znači „nema ga“.
    let missing = (1..seen.len()).filter(|&v| !seen[v]);
    missing.map(|v| v as i32).collect()
}
