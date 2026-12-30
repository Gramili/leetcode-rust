//! Deset je dva puta pet: polovina i mesto u njoj bacaju se odvojeno.

/// U proseku 7/6 + 7/5, dakle oko 2,57 poziva.
pub fn rand10(mut rand7: impl FnMut() -> i32) -> i32 {
    // Od 1 do 6 ima tri parna i tri neparna broja. Sedmica bi bila
    // četvrti neparan, pa se za nju baca ponovo.
    let mut half = rand7();
    while half == 7 {
        half = rand7();
    }
    // Od 1 do 5: šestica i sedmica se bacaju ponovo.
    let mut fifth = rand7();
    while fifth > 5 {
        fifth = rand7();
    }
    // Parno je donja polovina, 1 do 5, a neparno gornja, 6 do 10.
    if half % 2 == 0 { fifth } else { fifth + 5 }
}
