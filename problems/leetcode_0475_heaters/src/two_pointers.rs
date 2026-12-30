//! Oba niza uređena: najbliža grejalica se pomera samo udesno.

/// Što je kuća desnije, njena najbliža grejalica nije levlja.
pub fn find_radius(mut houses: Vec<i32>, mut heaters: Vec<i32>) -> i32 {
    houses.sort_unstable();
    heaters.sort_unstable();
    let far = |house: i32, at: usize| (house - heaters[at]).abs();
    let last = heaters.len() - 1; // bar jedna uvek postoji
    let (mut at, mut radius) = (0, 0);
    for house in houses {
        // Sledeća se uzima i kad je jednako daleko: dve grejalice na istom
        // mestu bi inače zauvek zaustavile pokazivač.
        while at < last && far(house, at + 1) <= far(house, at) {
            at += 1;
        }
        radius = radius.max(far(house, at));
    }
    radius
}
