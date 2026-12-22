//! Svi rezovi: krug se preseče na svakoj kući i reši kao prava ulica.

/// U krugu od bar dve kuće neka mora da ostane neuzeta. Na njoj krug sme
/// da se preseče. Ne zna se koja je, pa se probaju sve.
pub fn rob(nums: Vec<i32>) -> i32 {
    /// Najveći zbir u pravoj ulici, kao u zadatku 198.
    fn street<'a>(houses: impl Iterator<Item = &'a i32>) -> i32 {
        let (mut before, mut best) = (0, 0);
        for value in houses {
            (before, best) = (best, best.max(before + value));
        }
        best
    }
    if let [only] = nums[..] {
        return only; // jedina kuća nema suseda i ne mora da se preskoči
    }
    let cuts = (0..nums.len()).map(|skipped| {
        // ulica kreće iza preskočene kuće i obiđe krug do nje
        let after = &nums[skipped + 1..];
        let around = &nums[..skipped];
        street(after.iter().chain(around))
    });
    cuts.max().unwrap_or(0)
}
