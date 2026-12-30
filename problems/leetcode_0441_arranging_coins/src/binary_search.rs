//! Binarna pretraga po broju redova: staje li k redova u n novčića?
//! Vreme O(log n), dodatna memorija O(1).

pub fn arrange_coins(n: i32) -> i32 {
    // 65535 punih redova je najviše za i32: već 65536 ih traži previše.
    const MOST: i32 = 65_535;

    // k redova traži 1 + 2 + ... + k novčića. Proizvod ide u i64, jer
    // već za k = 46341 ne staje u i32, iako njegova polovina staje.
    let coins = |k: i32| i64::from(k) * i64::from(k + 1) / 2;

    // Uvek važi: `low` redova staje, a više od `high` ne staje.
    let (mut low, mut high) = (1, MOST.min(n));
    while low < high {
        // Naviše, inače bi se za dva susedna broja petlja zaglavila.
        let middle = low + (high - low + 1) / 2;
        if coins(middle) <= i64::from(n) {
            // Staje: možda staje i više, pa sredina ostaje u igri.
            low = middle;
        } else {
            high = middle - 1;
        }
    }
    low
}
