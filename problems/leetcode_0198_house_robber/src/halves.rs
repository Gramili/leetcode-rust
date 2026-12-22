//! Podeli pa vladaj: polovine se reše nezavisno, pa se spoje na šavu.

/// Na šavu dve polovine smetaju jedna drugoj samo ivičnim kućama. Zato se
/// za svaki deo čuvaju četiri zbira: sme li ili ne sme da se uzme njegova
/// prva, i sme li ili ne sme njegova poslednja kuća.
pub fn rob(nums: Vec<i32>) -> i32 {
    /// `sums[f][l]`: f = 1 znači da prva kuća sme da se uzme, a l = 1 da
    /// sme poslednja. Sme, a ne mora.
    fn solve(part: &[i32]) -> [[i32; 2]; 2] {
        match part {
            [] => return [[0, 0], [0, 0]],
            // jedina kuća je i prva i poslednja, pa trebaju obe dozvole
            [value] => return [[0, 0], [0, *value]],
            _ => {}
        }
        let (left, right) = part.split_at(part.len() / 2);
        let (a, b) = (solve(left), solve(right));
        // od dve kuće na šavu sme ili leva ili desna
        let join = |f: usize, l: usize| {
            let left_may = a[f][1] + b[0][l];
            let right_may = a[f][0] + b[1][l];
            left_may.max(right_may)
        };
        [[join(0, 0), join(0, 1)], [join(1, 0), join(1, 1)]]
    }
    solve(&nums)[1][1]
}
