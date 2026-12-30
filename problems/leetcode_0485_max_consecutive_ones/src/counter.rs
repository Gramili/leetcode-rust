//! Jedan brojač: jedinica ga poveća, a nula vrati na početak.

pub fn find_max_consecutive_ones(nums: Vec<i32>) -> i32 {
    let (mut run, mut best) = (0, 0);
    for x in nums {
        if x == 1 {
            run += 1;
        } else {
            // Niz jedinica je prekinut. Tek sada se zna koliki je bio.
            best = best.max(run);
            run = 0;
        }
    }
    // Poslednji niz ne mora da ima nulu iza sebe.
    best.max(run)
}
