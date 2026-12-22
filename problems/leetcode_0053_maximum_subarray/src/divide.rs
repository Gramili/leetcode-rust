//! Podeli pa vladaj: svaka polovina se opiše sa četiri broja.
//! Vreme O(n), dodatna memorija O(log n) za rekurziju.

pub fn max_sub_array(nums: Vec<i32>) -> i32 {
    /// Sve što druga polovina treba da zna o ovoj.
    struct Part {
        total: i32,  // zbir celog dela
        prefix: i32, // najveći zbir koji počinje na levoj ivici
        suffix: i32, // najveći zbir koji se završava na desnoj ivici
        best: i32,   // najveći zbir bilo gde unutra
    }

    fn solve(nums: &[i32]) -> Part {
        // Jedan broj: sva četiri odgovora su on sam.
        if let &[x] = nums {
            return Part {
                total: x,
                prefix: x,
                suffix: x,
                best: x,
            };
        }

        let (left, right) = nums.split_at(nums.len() / 2);
        let (l, r) = (solve(left), solve(right));

        Part {
            total: l.total + r.total,
            // Ili ostaje u levoj polovini, ili je pređe celu.
            prefix: l.prefix.max(l.total + r.prefix),
            suffix: r.suffix.max(r.total + l.suffix),
            // Treća mogućnost je deo koji prelazi preko sredine.
            best: l.best.max(r.best).max(l.suffix + r.prefix),
        }
    }

    solve(&nums).best
}
