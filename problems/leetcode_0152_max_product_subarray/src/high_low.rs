//! Kadane sa dva broja: najveći i najmanji proizvod koji se ovde završava.
//! Vreme O(n), dodatna memorija O(1).

pub fn max_product(nums: Vec<i32>) -> i32 {
    let mut best = nums[0];
    // Najveći i najmanji proizvod dela koji se završava na prethodnom
    // mestu. Najmanji je potreban jer ga negativan broj pretvori u najveći.
    let (mut high, mut low) = (nums[0], nums[0]);

    for &x in &nums[1..] {
        // Deo ili počinje baš ovde (samo x), ili nastavlja jedan od dva
        // prethodna. Oba proizvoda se računaju pre bilo kakve izmene.
        let (a, b) = (high * x, low * x);
        high = x.max(a).max(b);
        low = x.min(a).min(b);
        best = best.max(high);
    }
    best
}
