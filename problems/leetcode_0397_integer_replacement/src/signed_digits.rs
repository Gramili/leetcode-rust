//! Bez petlje: koraci pohlepnog puta se čitaju iz bitova brojeva n i 3n.
//! O(1) vremena i memorije.

pub fn integer_replacement(n: i32) -> i32 {
    // 3n ne staje u 32 bita.
    let n = n as u64;
    // Jedinica tamo gde put menja broj za ±1, i na mestu gde se završava.
    let changes = (n ^ (3 * n)) >> 1;
    // Najviša jedinica: toliko puta se polovi.
    let halvings = changes.ilog2();
    let ones = changes.count_ones() - 1;
    // Put prolazi kroz 3, a odatle je naniže korak kraće nego preko 4.
    let through_three = halvings >= 2 && changes >> (halvings - 2) == 0b101 && n.ilog2() < halvings;
    (halvings + ones - u32::from(through_three)) as i32
}
