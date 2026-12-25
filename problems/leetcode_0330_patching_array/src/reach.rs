//! Domet: ako postoje svi zbirovi do nekog broja, dovoljan je taj broj.

/// Jedan prolaz kroz uređen niz, uz dodatke samo kad nastane rupa.
pub fn min_patches(nums: Vec<i32>, n: i32) -> i32 {
    // domet ume da pređe n, a sa njim i i32
    let n = i64::from(n);
    let mut nums = nums.into_iter().map(i64::from).peekable();
    let mut reach = 0; // svaki zbir od 1 do reach može da se napravi
    let mut patches = 0;
    while reach < n {
        // broj do reach + 1 se nadovezuje bez rupe
        if let Some(x) = nums.next_if(|&x| x <= reach + 1) {
            reach += x;
        } else {
            // zbir reach + 1 nedostaje, pa se dodaje baš on
            reach = 2 * reach + 1;
            patches += 1;
        }
    }
    patches
}
