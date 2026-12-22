//! Dve promenljive: zbir do prethodne kuće i zbir do one pre nje.

/// Ulica se gradi kuću po kuću. Nova kuća se ili preskoči, pa ostaje
/// dosadašnji zbir, ili uzme uz zbir koji ne dira njenog suseda.
pub fn rob(nums: Vec<i32>) -> i32 {
    // best: najviše iz svih dosadašnjih kuća
    // before: isto to, ali bez poslednje od njih
    let (mut before, mut best) = (0, 0);
    for value in nums {
        // desna strana se izračuna cela, pa tek onda upiše
        (before, best) = (best, best.max(before + value));
    }
    best
}
