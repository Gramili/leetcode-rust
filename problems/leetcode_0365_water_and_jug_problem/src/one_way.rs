//! Presipanje u jednom smeru: puni prvi, prelivaj u drugi, prazni drugi.
//! Vreme O(m + n), dodatna memorija O(1), za sudove od m i n litara.

pub fn can_measure_water(x: i32, y: i32, target: i32) -> bool {
    // Više od oba puna suda ne staje, a oba puna su uvek moguća.
    if target >= x + y {
        return target == x + y;
    }

    // Pamti se samo ukupna voda. Pre svakog koraka je prelivena u drugi
    // sud koliko staje, pa se iz zbira zna i koliko je u kom sudu.
    let mut water = 0;
    loop {
        if water == target {
            return true;
        }
        water = if water < y {
            // Drugi sud nije pun, dakle prvi je prazan: napuni ga.
            water + x
        } else {
            // Drugi sud je pun: prospi ga, a ostatak ostaje u prvom.
            water - y
        };
        // Oba suda su opet prazna, i dalje bi se sve ponavljalo.
        if water == 0 {
            return false;
        }
    }
}
