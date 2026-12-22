//! Jedan prolaz: oba reza se računaju istovremeno.

/// Dve ulice se razlikuju samo na krajevima. Zato jedan prolaz nosi dva
/// para zbirova: jedan zna za prvu kuću, a drugi ne.
pub fn rob(nums: Vec<i32>) -> i32 {
    let Some((&first, rest)) = nums.split_first() else {
        return 0;
    };
    if rest.is_empty() {
        return first; // nema drugog kraja sa kojim bi se sudarila
    }
    // par koji zna za prvu kuću, u stanju odmah posle nje
    let (mut before, mut best) = (0, first);
    // par za koji prva kuća ne postoji
    let (mut free_before, mut free_best) = (0, 0);
    for value in rest {
        (before, best) = (best, best.max(before + value));
        let free_take = free_before + value;
        (free_before, free_best) = (free_best, free_best.max(free_take));
    }
    // `before` kasni za jednu kuću, pa ne zna za poslednju: to je ulica
    // bez nje. `free_best` je ulica bez prve.
    before.max(free_best)
}
